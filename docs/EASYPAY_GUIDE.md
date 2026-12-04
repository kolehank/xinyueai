# EASYPAY（易支付）渠道接入说明

> 更新：2026-12-03 · 对象：DaoSheng AI 支付模块（`server/src/payments/`）
> 定位：本文解释「EASYPAY」渠道是什么、平台怎么用它、真实风险，以及如何配置/验证。

## 一句话结论

**EASYPAY 不是"某个支付公司"，而是"彩鸿易支付"这套开源聚合支付系统约定俗成的协议**：平台把订单跳转到第三方易支付站点的 `submit.php`，对方收款后回调 `notify_url`，通过 MD5 签名校验。接它**不需要也不应该自己部署**，本质等于"租"一个第三方聚合支付商户号，资金风险完全取决于那个站点的信誉。

## 它在 DaoSheng AI 里的实现（代码为准）

### 1. 渠道定义

- `server/src/payments/payment.constants.ts`：`PAYMENT_PROVIDERS = ['MANUAL', 'EASYPAY', 'STRIPE', 'EXTERNAL']`，EASYPAY 支持 `alipay`、`wechat` 两种支付方式
- 数据库 `PaymentChannel` 表：`providerKey='EASYPAY'` 的行 + `publicConfig`（apiUrl、merchantId）+ `encryptedSecrets`（merchantKey）

### 2. 配置需要三个值（管理后台「电商 → 支付渠道」）

| 字段 | 说明 | 校验（`payments.service.ts:477-480`） |
| --- | --- | --- |
| API 地址 | 易支付站点的根地址，如 `https://pay.example.com` | 必须是可公网访问的 HTTP(S) URL（防 SSRF） |
| 商户 ID（PID） | 该站点分配的数字编号 | 必须纯数字 |
| 商户密钥 | 下单/回调签名密钥 | **≥16 位**（MD5 签名强度依赖它） |

### 3. 下单（创建支付链接）

`payments.service.ts:363-367` —— 跳转式，无服务端建单：

```
GET {apiUrl}/submit.php?
  pid={merchantId}
  &type=wxpay|alipay
  &out_trade_no={本站交易号}
  &notify_url={本站}/v1/payments/webhooks/{channelId}
  &return_url={本站}/?payment=success&trade={交易号}
  &name={商品名≤100字符}
  &money={金额保留两位小数}
  &sign_type=MD5
  &sign={MD5 签名}
```

**签名算法**（`easyPaySign`，`payments.service.ts:452`）：
1. 取除 `sign`、`sign_type` 外的所有非空参数
2. 按键名 **ASCII 字典序**排序，拼成 `k1=v1&k2=v2...`
3. `MD5(拼接串 + 商户密钥)`，hex 小写

### 4. 异步回调（验签）

`verifyEasyPay`（`payments.service.ts:431-435`）—— 平台收到易支付的异步通知 POST：
- 用同样规则重算 sign，`safeEqual` 常数时间比较（防时序攻击）
- 要求 `trade_status` ∈ `TRADE_SUCCESS`/`TRADE_FINISHED`
- 通过后记入 `PaymentWebhookEvent` 表，按金额核对后入账

### 5. 退款

`payments.service.ts:409-416` —— 调 `POST {apiUrl}/api.php`，表单 `act=refund&pid&key&trade_no&money`，解析 JSON `code∈{0,1,200}` 视为成功。

## 彩鸿易支付是什么（背景）

- 由"郑州追梦网络科技有限公司"开发的开源免签约聚合支付产品，GitHub 可查源码（`maajiko/Epay` 667★、`Blokura/Epay` 254★），2026 年仍活跃更新（新增抖音支付、TOTP 后台、风控等）
- "易支付"这个词基本是这套系统的通用代号：**全互联网的 XX 易支付站点，绝大多数是个人用这套源码（或魔改版）部署的第三方平台**，互相独立、没有统一官方文档，接口文档在各站点自己的 `/doc.php`
- 协议特征相对统一：`submit.php` 下单 + `pid` + MD5 签名 + `notify_url` 回调（实现见上）

## 真实风险（务必读）

| 风险 | 说明 | 缓解 |
| --- | --- | --- |
| **平台跑路/冻结** | 第三方站点代收资金，钱先到它账上再结算给你 | 只放小额试跑；优先自有商户号方案 |
| **拦截/克扣** | 无资质站点被风控、黑名单，交易失败率高 | 出问题立刻停用该渠道 |
| **MD5 协议弱** | 签名强度依赖密钥长度，MD5 本身非抗碰撞 | 项目已强制密钥 ≥16 位 |
| **无牌照** | 彩鸿易支付本身不定位于持牌收单 | 合规经营请走微信/支付宝官方商户直连 |

## 与"自建/直连"的对比

| | EASYPAY（第三方站点） | 自托管网关（Jeepay/DaxPay） | 官方直连 SDK |
| --- | --- | --- | --- |
| 要商户资质 | 通常不需要（免签约） | 需要（或服务商） | **必须** |
| 资金路径 | 第三方代收 → 你 | 网关 → 官方/服务商 → 你 | 官方 → 你 |
| 技术对接量 | 最小（填 3 个值） | 中（部署 Java 服务 + 对接） | 中（写签名/回调） |
| 合规/资金安全 | 最差 | 中 | **最好** |
| 适合 | 验证期/小额 | 有一定体量后 | 正式经营 |

## 平台里的配置步骤

1. 管理后台 → 「电商与支付」→ 支付渠道 → 添加渠道，选择 **EASYPAY**
2. 填入 易支付站点的 API 地址 / PID / 商户密钥（≥16 位）
3. 勾选支持的支付方式（支付宝 / 微信），设金额上下限、费率（`feeRateBps`）
4. 保存后渠道健康检查，用一笔小额真实订单走通「下单 → 扫码 → 回调 → 创作点入账 → 退款」全链路
5. 强烈建议把 `WEB_ORIGIN`、`return_url` 域名和回调地址对齐到正式域名

## 相关文件索引

- 协议枚举：`server/src/payments/payment.constants.ts`
- 下单/验签/退款：`server/src/payments/payments.service.ts:363-435`（EASYPAY 部分）
- Webhook 入口：`server/src/payments/payments.controller.ts`
- 管理端配置表单：`admin/src/views/daosheng/commerce/index.vue:336-360`
- 渠道表结构：`server/prisma/schema.prisma` → `model PaymentChannel`