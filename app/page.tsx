import { FeatureList } from "@/components/home/feature-list";
import { Hero } from "@/components/home/hero";
import { QuickQuestions } from "@/components/home/quick-questions";
import { ValueProps } from "@/components/home/value-props";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureList />
      <QuickQuestions />
      <ValueProps />
    </>
  );
}