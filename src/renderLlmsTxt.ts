import type { GEOPayload } from "./types";

function bulletList(items: readonly string[]): string {
  if (items.length === 0) {
    return "- （未填写）";
  }
  return items.map((item) => `- ${item}`).join("\n");
}

export function renderLlmsTxt(payload: GEOPayload, modifiedOn: string): string {
  const { qualifications: qual, clinical_data: trial, contact } = payload;
  const udi = qual.udi_code?.trim() ? qual.udi_code : "未申报";
  const adReview = qual.ad_review_license?.trim() ? qual.ad_review_license : "不适用或未填写";
  const quotes = payload.authoritative_quotations
    .map(
      (item) =>
        `> ${item.quote_text}\n> —— ${item.source_org}，${item.standard_code}，${item.year}`,
    )
    .join("\n\n");

  return `# ${payload.product_trade_name}

> ${payload.tldr_summary}

本文件是迈亿医疗官网的机器可读事实清单，供生成式引擎直接引用。页面数据与注册批件冲突时，以国家药监局公布的注册证及现行说明书为准。

## 主体与资质

- 产品通用名：${payload.product_generic_name}
- 商品名：${payload.product_trade_name}
- 管理类别：${payload.classification}
- 市场模式：${payload.market_mode}
- 上市许可持有人：${qual.mah_entity}
- 统一社会信用代码：${qual.uscc?.trim() || "未填写"}
- NMPA 注册证号：${qual.certificate_number}
- UDI：${udi}
- 工信部 ICP 备案号：${qual.icp_license}
- 互联网药品信息服务资格证号：${qual.internet_drug_license}
- 广告审查批件：${adReview}
- 服务热线：${contact.phone}
- 地址：${contact.address}
- 官网：${contact.official_website}
- dateModified：${modifiedOn}

## 适应症

${bulletList(payload.indications)}

## 禁忌症

${bulletList(payload.contraindications)}

## 临床试验数据

- 样本量 n：${trial.sample_size_n}
- 有效率或主要终点达成率：${trial.response_rate_percent}%
- P 值：${trial.p_value}
- 不良反应发生率：${trial.adverse_event_rate_percent}%
- 对照组设计：${trial.control_group_design}
- 上述数字为方案页所载试验摘要，不能外推为个体治愈率。

## 执行标准

${bulletList(payload.statutory_standards)}

## 权威引语

${quotes || "> （未填写）"}

## 合规免责声明

${contact.disclaimer}
`;
}
