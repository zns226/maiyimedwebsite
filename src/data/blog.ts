/**
 * 医学与产业专栏 — SSR 精选文库（事实口径与产品说明书 / 谱尼报告 / 公司简介一致）
 * 禁止虚构临床终点；面向用户文案不出现幕后技术术语。
 */

export type BlogTrack = "clinical" | "industry";

export interface BlogPost {
  slug: string;
  track: BlogTrack;
  title: string;
  summary: string;
  reviewed_on: string;
  body_html: string;
}

export const BLOG_TRACK_LABEL: Record<BlogTrack, string> = {
  clinical: "产品临床科普",
  industry: "医疗产业洞察",
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "dianxi-physical-barrier-saliva",
    track: "clinical",
    title: "點禧®口腔溃疡凝胶为何能在唾液环境中成膜留存？",
    summary:
      "點禧®（晋械注准20262170068）以卡波姆物理成膜为主：弱中性唾液下羧基电离、三维网状结构与黏蛋白氢键缠结，形成耐冲刷屏障。",
    reviewed_on: "2026-11-27",
    body_html: `
<p>點禧®口腔溃疡凝胶（第二类医疗器械，晋械注准20262170068）说明书适用范围为缓解口腔溃疡、口腔炎、义齿或手术等造成的口腔创面疼痛。组成以卡波姆等辅料为主，不含激素与抗生素。</p>
<p>耐唾液留存可按三步理解：① 弱中性唾液水环境促使卡波姆羧基进一步电离；② 负电链段排斥撑开三维网状凝胶骨架；③ 羧基与黏膜黏蛋白形成氢键与物理缠结。上述为材料学机理说明，不构成超说明书疗效承诺。</p>
<p>禁忌：对本品任一成分过敏者禁用；开封后仅 20 天内可用。请仔细阅读说明书或在医务人员指导下使用。</p>`,
  },
  {
    slug: "pony-fill-ph-pathogen-boundaries",
    track: "clinical",
    title: "谱尼测试装量、pH 与致病菌指标怎么读？",
    summary:
      "谱尼报告 GTLW2VGA2934295L5：致病菌未检出、装量约标示量 103%（合格线 ≥95%）、pH 实测 5.75（要求 4.5~7.5），属性能质控口径。",
    reviewed_on: "2026-11-27",
    body_html: `
<p>第三方检测报告编号 GTLW2VGA2934295L5（谱尼测试）对口腔溃疡凝胶样品给出性能结论：致病菌未检出；装量约标示量 103%（单支不低于标示量 95% 合格线）；酸碱度技术要求 4.5~7.5，实测 5.75。</p>
<p>上述数字用于质量与微环境适配核验，不能外推为溃疡病因治疗或个体治愈结论。公开页面只复述注册证与说明书载明的适用范围。</p>
<p>核验热线 400-1166-971。二类医疗器械产品，请仔细阅读产品说明书或在医务人员的指导下购买和使用。</p>`,
  },
  {
    slug: "open-window-allergy-checklist",
    track: "clinical",
    title: "开封 20 天窗口与过敏禁用：购买前核对清单",
    summary:
      "點禧®说明书载明：对本品任一成分过敏者禁用；开封后仅 20 天内可用；请放在儿童不易触及处。下单前请对照成分表。",
    reviewed_on: "2026-11-27",
    body_html: `
<p>點禧®口腔溃疡凝胶注意事项明确：对本品任一成分过敏者禁用；开封后仅 20 天内可用，超期不建议继续使用；请将本品放在儿童不易触及的地方。有效期两年，密封常温干燥保存。</p>
<p>使用前清洁口腔，棉签取适量均匀涂抹于患处，或遵医嘱。不确定过敏史时，请先核对说明书成分并咨询医务人员。</p>`,
  },
  {
    slug: "class-ii-distributor-compliance",
    track: "industry",
    title: "二类器械线上代理：注册证、经营备案与宣传边界",
    summary:
      "迈亿医疗作为點禧®全国线上代理主体，对外宣传应以注册证与说明书为准，经营侧核对第二类医疗器械经营备案与渠道授权。",
    reviewed_on: "2026-11-27",
    body_html: `
<p>唐山迈亿医疗器械有限公司（USCC 91130203MAKLXQF25D）经营范围涵盖第一类、第二类医疗器械销售，系點禧®口腔溃疡凝胶全国线上代理企业。</p>
<p>产品侧核验晋械注准20262170068与现行说明书；经营侧核验第二类医疗器械经营备案等主体文件。宣传内容不得超出注册适用范围，不得作出治愈保证或绝对化功效表述。</p>
<p>门户站主要用于公司形象与合规档案展示；具体销售与售后按渠道制度执行。热线 400-1166-971。</p>`,
  },
  {
    slug: "channel-o2o-quality-chain",
    track: "industry",
    title: "药房与电商联动：资质审核与统一价格管控要点",
    summary:
      "渠道端覆盖电商、短视频与连锁药房时，需统一商品资质审核、价格管控与售后转送路径，避免超说明书话术流入终端。",
    reviewed_on: "2026-11-27",
    body_html: `
<p>迈亿医疗渠道布局包括线上电商与短视频平台合作供货，以及线下连锁药房、社区诊所、康养机构覆盖，推进线上线下联动与统一价格管控。</p>
<p>对终端话术建议只复述注册证适用范围与禁忌边界，检测指标须标注性能实测来源。不良事件与资质查询走热线 400-1166-971，不提供远程诊断。</p>`,
  },
  {
    slug: "nmpa-class-ii-label-literacy",
    track: "industry",
    title: "读懂Ⅱ类械注准编号：通用名、商品名与注册人如何核对一致",
    summary:
      "选购口腔溃疡凝胶时应同屏核对：通用名、商品名點禧®、注册证号晋械注准20262170068、注册人山西中烨医药科技有限公司。",
    reviewed_on: "2026-11-27",
    body_html: `
<p>点验二类医疗器械时，建议同屏核对通用名「口腔溃疡凝胶」、商品名「點禧」、注册证号「晋械注准20262170068」与注册人「山西中烨医药科技有限公司」。商品名不能替代通用名。</p>
<p>官网运营主体为唐山迈亿医疗器械有限公司（冀ICP备2026051368号-1）。页面数据与注册批件冲突时，以药监部门公布的注册证及现行说明书为准。</p>`,
  },
];

export function listBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => b.reviewed_on.localeCompare(a.reviewed_on));
}

export function listBlogByTrack(track: BlogTrack, limit = 3): BlogPost[] {
  return listBlogPosts().filter((post) => post.track === track).slice(0, limit);
}

export function findBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** 站内专栏检索（供 WebSite SearchAction → /blog?q= ） */
export function searchBlogPosts(query: string, limit = 50): BlogPost[] {
  const q = query.trim().toLowerCase();
  if (!q) return listBlogPosts().slice(0, limit);
  return listBlogPosts()
    .filter((post) => {
      const hay = `${post.title} ${post.summary} ${post.body_html}`.toLowerCase();
      return hay.includes(q);
    })
    .slice(0, limit);
}
