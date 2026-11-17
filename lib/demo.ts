import type { ScreenGuide } from "@/lib/types";

/** 界面示例数据（非实时 AI 结果），用于演示标注与步骤 UI */
export const DEMO_SCREEN: ScreenGuide = {
  summary:
    "这是「市第一人民医院」的预约挂号页面。您需要先选一个科室，再点「下一步」。",
  steps: [
    {
      order: 1,
      title: "先选一个科室",
      detail:
        "在内科、外科、骨科、眼科里，点一下您要看的那个科室右边的蓝色「选择 >」。比如看内科，就点内科那一行。",
    },
    {
      order: 2,
      title: "确认后点下一步",
      detail: "选好科室后，点页面下方蓝色的「下一步」按钮，继续选择就诊时间。",
    },
  ],
  highlights: [
    { label: "内科（点右侧选择 >）", x: 0.042, y: 0.223, w: 0.917, h: 0.09 },
    { label: "下一步按钮", x: 0.042, y: 0.648, w: 0.917, h: 0.078 },
  ],
};

export const DEMO_FRAUD_TEXT =
  "【社保中心】您的社保账户已失效，请立即点击 http://shebao-verify.cn 补录信息，逾期将冻结账户。如需帮助请回复验证码 8842。";

export const QUICK_QUESTIONS = [
  "怎么和子女打微信视频？",
  "手机字太小，怎么调大？",
  "医保报销要带什么材料？",
  "怎么在网上挂号看病？",
];