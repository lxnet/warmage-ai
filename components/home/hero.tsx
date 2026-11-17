import { Camera, MessageCircle } from "lucide-react";
import Link from "next/link";
import { PhoneIllustration } from "@/components/home/phone-illustration";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="container-page grid items-center gap-10 py-10 md:grid-cols-2 md:py-16">
      <div className="animate-fade-up">
        <Badge tone="green" className="mb-4">
          Hack4Good · 技术向善
        </Badge>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl">
          您好，
          <br />
          有什么需要我帮忙的吗？
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted">
          不必害怕复杂的手机操作，不必担心看不懂的信息。
          暖龄AI 把难懂的内容，讲成您听得懂的大白话。
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/screen">
              <Camera className="size-6" aria-hidden />
              拍一张，我帮您看
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/chat">
              <MessageCircle className="size-6" aria-hidden />
              直接问我
            </Link>
          </Button>
        </div>
        <p className="mt-5 text-sm font-medium text-primary-strong">
          有问题，拍给我看；有困难，说给我听。
        </p>
      </div>
      <div className="relative">
        <PhoneIllustration className="mx-auto w-full max-w-sm animate-fade-up" />
      </div>
    </section>
  );
}