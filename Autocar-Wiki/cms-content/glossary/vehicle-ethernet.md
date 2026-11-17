---
title: 车载以太网
slug: vehicle-ethernet
core_takeaway: 车载以太网提供高带宽车内网络，支撑域控、摄像头与 OTA，与 CAN/LIN 等并存于分层 EEA。
last_updated: '2026-07-20'
geo_publish: true
related:
  - eea-electrical-architecture
  - distributed-vs-centralized-eea
  - domain-controller
  - fota
  - perception-stack
  - tech-safety
vault_source: glossary/vehicle-ethernet.md
type: glossary
domain: safety
schema_type: TechArticle
---
# 车载以太网

## 术语定义

**车载以太网**将以太网物理层与车规协议栈用于车辆内部通信（常见 100BASE-T1、1000BASE-T1 等），服务摄像头视频、域控制器互联、中央计算、诊断刷写与 [[PFwiki/Autocar-wiki/concepts/fota|FOTA]] 等**高带宽**路径。它通常与 CAN、CAN-FD、LIN 等并存：传统控制链路仍大量使用 CAN 族，以太网更多承担骨干与大数据角色，而不是「一根网线取代全车总线」。

车载实现强调单对双绞线、连接器、EMC、唤醒与功能安全相关需求，与消费级家用网线直连不可混谈。

## 为什么重要

多路高清摄像头、集中式算力与整车软件升级，使低带宽总线难以作为唯一骨干。以太网是 [[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|电子电气架构]] 向域集中、中央计算演进的基础设施之一：没有足够带宽与时间敏感能力，[[PFwiki/Autocar-wiki/concepts/domain-controller|域控制器]] 与感知融合难以规模化落地。它也扩大了网络安全边界——高带宽通道必须配合分区、网关与访问控制。

## 关键分层 / 对照

| 网络 | 典型用途 | 带宽特征 |
|:---|:---|:---|
| LIN | 简单车身执行器 | 很低 |
| CAN / CAN-FD | 动力、底盘、车身控制 | 中低，实时控制成熟 |
| 车载以太网 | 摄像头、域控互联、OTA、诊断骨干 | 高 |
| 网关 / 交换机 | 协议转换、QoS、安全隔离 | — |

架构选型见 [[PFwiki/Autocar-wiki/compare/distributed-vs-centralized-eea|分布式 vs 集中式 EEA]]。智驾视频链路与 [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]] 强相关。

## 边界与误区

1. **「有以太网 = 已是中央计算」**：以太网是传输能力，架构形态另论。
2. **不是家用千兆网口直接上车**：物理层、连接器与 EMC 要求不同。
3. **高带宽不能取消安全分区**：骨干越强，防火墙与身份认证越重要。
4. **「全车以太网」宣传需核对**：执行器层仍可能保留 CAN/LIN。

## FAQ

### 和家用千兆网一样吗？

协议族同源，但车载物理层、EMC、唤醒与可靠性要求不同，不能等同家用交换机方案。

### 为什么还要保留 CAN？

大量执行器与成熟控制链路仍适合 CAN/CAN-FD；以太网更适合骨干与大数据。

### 和智驾摄像头什么关系？

多路摄像头数据常经以太网进入域控，带宽与同步影响感知时延。

### 和 OTA 什么关系？

大包下载与多 ECU 刷写依赖高带宽与可靠诊断通道，见 FOTA。

## 相关链接

- [[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]] · [[PFwiki/Autocar-wiki/concepts/domain-controller|域控制器]] · [[PFwiki/Autocar-wiki/concepts/fota|FOTA]] · [[PFwiki/Autocar-wiki/topics/tech-safety|安全域]]
