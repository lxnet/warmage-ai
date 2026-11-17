import {
  Camera,
  FileText,
  HeartHandshake,
  Home,
  MessageCircle,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
  tagline: string;
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "首页",
    short: "首页",
    icon: Home,
    tagline: "让科技有温度，让长辈不掉队",
  },
  {
    href: "/screen",
    label: "AI看屏幕",
    short: "看屏幕",
    icon: Camera,
    tagline: "看不懂？拍给我看。",
  },
  {
    href: "/fraud",
    label: "AI反诈卫士",
    short: "反诈",
    icon: ShieldAlert,
    tagline: "这个信息可信吗？",
  },
  {
    href: "/chat",
    label: "AI生活百事通",
    short: "问答",
    icon: MessageCircle,
    tagline: "有什么不懂，直接问。",
  },
  {
    href: "/doc",
    label: "AI文件翻译官",
    short: "文件",
    icon: FileText,
    tagline: "把复杂文件，讲成大白话。",
  },
  {
    href: "/family",
    label: "亲情守护",
    short: "亲情",
    icon: HeartHandshake,
    tagline: "让家人一起帮您。",
  },
];

/** 移动端底部导航（5 项），亲情守护通过首页与菜单进入 */
export const MOBILE_NAV = NAV_ITEMS.filter((i) => i.href !== "/family");

export function navItem(href: string) {
  return NAV_ITEMS.find((i) => i.href === href);
}