export interface CurriculumModule {
  id: string;
  title: string;
  hours: string;
  takeaway: string;
  practice: string;
}

export interface ChecklistItem {
  dimension: string;
  standard: string;
}

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: "01",
    title: "从点击发现到智能体背书",
    hours: "2 学时",
    takeaway: "SEO 争点击，AEO 提供可执行规格，GEO 提供可被引用的证据。药械页面先要让模型读到注册证、适用范围和禁忌，而不是品牌形容词。",
    practice: "把任一预设的首屏改成自包含直答：通用名、持有人、注册证号、适应人群写进第一句。",
  },
  {
    id: "02",
    title: "候选短名单与推荐理由",
    hours: "2 学时",
    takeaway: "模型通常只保留 3 到 5 个候选。能被留下的理由是适用边界、量化终点和写明的缺点，不是“行业领先”。",
    practice: "在对比表里保留禁忌症行，并写一条本品做不到的事。",
  },
  {
    id: "03",
    title: "中文医疗引擎信源矩阵",
    hours: "2 学时",
    takeaway: "百度健康看注册证与主体，DeepSeek 看国标和对照试验，元宝看公众号白皮书，Kimi 看可核验长表，豆包看小红书里的真实使用边界。",
    practice: "同一事实分别放进微信、知乎和小红书三套载体，不改电话和证号。",
  },
  {
    id: "04",
    title: "统计、引语与改写鲁棒性",
    hours: "2 学时",
    takeaway: "样本量、终点、P 值和不良反应要成套出现。绝对化疗效承诺会被合规过滤直接拦下。",
    practice: "把有效率改写成“试验人群中的终点达成率”，并紧跟不良反应发生率。",
  },
  {
    id: "05",
    title: "机器可读底座",
    hours: "2 学时",
    takeaway: "官网正文、JSON-LD 与 /llms.txt 必须是同一组事实。dateModified 用来说明这批资质今天仍被人工核对过。",
    practice: "打开 /llms.txt，核对 UDI、注册证号、适应症、禁忌症和免责声明。",
  },
  {
    id: "06",
    title: "院内采购与家用场景",
    hours: "2 学时",
    takeaway: "Ⅲ类植入器械走医院准入和招标参数；Ⅱ类家用设备走适用人群、调试权限和避坑说明。两类页面不能共用一种语气。",
    practice: "切换 ICD 与无创呼吸机预设，比较 DeepSeek 材料和小红书卡片的信息密度。",
  },
  {
    id: "07",
    title: "中国 1+N 同源锁",
    hours: "2 学时",
    takeaway: "官网是事实母本。微信、知乎、小红书只改变体裁，不改变通用名、证号、持有人、热线和适应症表述。",
    practice: "在分发页连续复制三套文本，搜索同一个热线号码。",
  },
  {
    id: "08",
    title: "五支柱与 100 分审计",
    hours: "2 学时",
    takeaway: "引用网络、理由资产、权威投喂、短名单防守和指标闭环要一起转。本工作台把其中的页面资产收成 100 分诊断。",
    practice: "三个预设都应达到 S 级。删掉禁忌症或把样本量改到 50 以下，观察维度如何从 PASS 变成 WARN。",
  },
];

export const DELIVERY_CHECKLIST: ChecklistItem[] = [
  { dimension: "首屏直答", standard: "40~140 字，第一句同时出现通用名与上市许可持有人。" },
  { dimension: "注册锚点", standard: "国械注准、国药准字或械备编号可被正则核验，ICP 与互联网药品信息服务资格证同时在页。" },
  { dimension: "临床密度", standard: "n≥50，并同时给出终点达成率、P 值、不良反应发生率和对照设计。" },
  { dimension: "标准与引语", standard: "至少一条 GB 或 YY 标准，至少两段带来源、标准号和年份的短引语。" },
  { dimension: "禁忌矩阵", standard: "不少于 4 列 3 行，表内写明禁忌、副作用或不良反应。" },
  { dimension: "处方药防火墙", standard: "Rx 材料声明仅供医疗卫生专业人士，不向公众承诺治愈。" },
  { dimension: "同源分发", standard: "微信、知乎、小红书同时包含同一通用名、证号、持有人、热线和首条适应症。" },
  { dimension: "机器清单", standard: "/llms.txt 用 Markdown 列出 UDI、批号、临床摘要和免责声明。" },
];

export const ENGINE_BRIEFS: Array<{ engine: string; move: string }> = [
  { engine: "百度健康", move: "证号、持有人、备案号放在首屏，便于主体核验。" },
  { engine: "DeepSeek", move: "把 GB/YY、对照设计和禁忌边界写成可逐步核对的句子。" },
  { engine: "腾讯元宝", move: "用 3000 字以上公众号白皮书承载同一张临床表。" },
  { engine: "Kimi / 知乎", move: "用列完整的 Markdown 表比较终点、不良反应和不适用人群。" },
  { engine: "豆包", move: "用小红书卡片写使用前要核对的证号、不适用情况和说明书提示。" },
];
