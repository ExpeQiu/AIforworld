---
title: UNECE R155
slug: unece-r155
core_takeaway: UNECE R155 规定车辆网络安全管理体系（CSMS）与型式认证要求，是智能网联汽车出口与合规的重要法规框架之一。
last_updated: '2026-07-20'
geo_publish: true
related:
  - fota
  - eea-electrical-architecture
  - functional-safety-iso26262
  - tech-safety
  - software-defined-vehicle-arc
  - vehicle-ethernet
vault_source: glossary/unece-r155.md
type: glossary
domain: safety
schema_type: FAQPage
---
# UNECE R155

## 术语定义

**UNECE R155** 是联合国欧洲经济委员会（WP.29）框架下关于**车辆网络安全**的法规，要求制造商建立并运行**网络安全管理系统（CSMS）**，并对适用车型进行型式认证。它关注的是：从开发、生产到售后，组织是否持续识别威胁、管控风险并响应事件——而不是单次实验室「测过一次」。

常与软件更新相关法规（讨论中多提及 R156）组合出现：联网车辆既要管「谁能改软件」，也要管「软件如何被安全地改」。架构与通道背景见 [[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]]、[[PFwiki/Autocar-wiki/glossary/vehicle-ethernet|车载以太网]]、[[PFwiki/Autocar-wiki/concepts/fota|FOTA]]。

## 为什么重要

远程诊断、车联服务与整车 OTA 扩大了攻击面。R155 把网络安全从「加几个加密芯片」提升为「可认证的管理体系」，对出口欧洲等市场、供应链审核与供应商准入有直接影响。对内容读者：看到「符合 R155」应理解为流程与认证主张，而不是「永不被攻击」。它与 [[PFwiki/Autocar-wiki/threads/software-defined-vehicle-arc|软件定义汽车演进]] 中的持续交付强相关。

## 关键分层 / 对照

| 要点 | 说明 |
|:---|:---|
| CSMS | 覆盖开发、生产、售后的组织流程与责任 |
| 威胁分析 | 资产、攻击路径、风险处置与监控 |
| 型式认证 | 适用市场需满足后方可销售 |
| 与 OTA | 更新通道、签名、回滚纳入控制 |
| 与功能安全 | [[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|ISO 26262]] 管随机失效；R155 管恶意威胁 |

## 边界与误区

1. **R155 ≠ 单次渗透测试报告**：强调管理体系持续运行与证据链。
2. **通过认证 ≠ 绝对安全**：目标是风险可控与响应机制。
3. **不能用单一法规概括全球**：目标市场决定适用条款；国内亦有并行标准体系。
4. **与功能安全不互相替代**：网关、OTA、域控处二者交叉，维度不同。

## FAQ

### 普通车主需要关心吗？

较少直接接触条款；可关注厂商是否说明更新安全机制与漏洞响应渠道。

### R155 和 R156 什么关系？

R155 侧重网络安全管理；R156 侧重软件更新管理。智能网联车常需组合满足（以目标市场为准）。

### 和功能安全冲突吗？

不冲突：一个防系统性/随机失效，一个防恶意利用。

### 「有防火墙」算符合 R155 吗？

技术控制只是一部分；缺少组织级 CSMS 与认证证据通常不够。

## 相关链接

- [[PFwiki/Autocar-wiki/concepts/fota|FOTA]] · [[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|功能安全 ISO 26262]] · [[PFwiki/Autocar-wiki/topics/tech-safety|安全域]]
