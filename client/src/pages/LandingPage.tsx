import Button from "../components/ui/Button";
import { IconAnalysis, IconGoal, IconRoadmap } from "../components/ui/icons";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <FinalCta />
    </>
  );
}

/* ---------------- Hero ---------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy px-[60px] pb-[110px] pt-[88px]">
      <div className="pointer-events-none absolute left-1/2 top-[44px] -ml-[18px] h-[520px] w-[760px] bg-[radial-gradient(closest-side,rgba(79,70,229,0.55),transparent_70%)] blur-[30px]" />
      <div className="pointer-events-none absolute left-1/2 top-[322px] -ml-[768px] h-[400px] w-[600px] bg-[radial-gradient(closest-side,rgba(37,99,235,0.28),transparent_70%)]" />

      <div className="relative mx-auto grid max-w-[1160px] grid-cols-[624px_1fr] items-start px-6">
        <div className="flex flex-col items-start gap-[18.8px]">
          <span className="rounded-full border border-brand px-[17px] py-1.5 text-sm text-indigo-300">
            Free career readiness check
          </span>
          <h1 className="pt-1 text-[48px] font-extrabold leading-[53.76px] tracking-[-0.96px] text-white">
            Build your career with <br />
            confidence
          </h1>
          <p className="max-w-[430px] text-lg leading-[28.8px] text-slate-300">
            Discover your skill gaps, understand your career readiness and follow
            a personalized learning roadmap.
          </p>
          <div className="flex gap-[14px] pt-[14px]">
            <Button to="/register">Get started</Button>
            <Button to="/#features" variant="outline">
              Learn more
            </Button>
          </div>
        </div>

        <ReadinessPreview />
      </div>
    </section>
  );
}

function ReadinessPreview() {
  return (
    <div
      className="mt-[29.5px] w-[511.2px] origin-top-left space-y-[13px] rounded-[18px] bg-white p-[18px] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_30px_80px_rgba(79,70,229,0.55)]"
      style={{
        transform: "matrix(0.969707, 0.0173568, -0.0422179, 0.99437, 0, 0)",
      }}
    >
      <div className="flex h-[21px] items-center justify-between">
        <span className="text-sm font-semibold text-navy">Career readiness</span>
        <span className="text-[11.7px] font-medium text-muted">
          Software Engineer
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div
          className="grid size-[90px] shrink-0 place-items-center rounded-full"
          style={{ background: "conic-gradient(#4f46e5 0 68%, #e2e8f0 0)" }}
        >
          <div className="grid size-[69px] place-items-center rounded-full bg-white text-[22px] font-bold text-navy">
            68%
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <SkillBar label="Frontend" value={81} color="bg-success" />
          <SkillBar label="Databases" value={58} color="bg-brand-blue" />
          <SkillBar label="System design" value={33} color="bg-brand-blue" />
        </div>
      </div>

      <PreviewRow text="Next: System design basics" tag="3 weeks" />
      <PreviewRow text="Completed: HTML & CSS" tag="Done" />
    </div>
  );
}

function SkillBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-[13px] leading-[19.5px] text-muted">{label}</p>
      <div className="h-[6.8px] overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function PreviewRow({ text, tag }: { text: string; tag: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-surface px-[13px] py-3 text-sm text-navy">
      <span>{text}</span>
      <span className="text-[13px] font-semibold text-success">{tag}</span>
    </div>
  );
}

/* ---------------- Shared heading ---------------- */

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-3 text-center">
      <h2 className="text-[36px] font-bold leading-[1.2] tracking-[-0.36px] text-ink">
        {title}
      </h2>
      <p className="mx-auto max-w-[560px] leading-[25.6px] text-muted">
        {subtitle}
      </p>
    </div>
  );
}

/* ---------------- Features ---------------- */

const features = [
  {
    title: "Skill analysis",
    text: "Compare your skills with what your target role needs and see exactly which ones are missing.",
    icon: <IconAnalysis className="size-12" />,
  },
  {
    title: "Career goals",
    text: "Pick the career you want and get a readiness score that shows how close you are.",
    icon: <IconGoal className="size-12" />,
  },
  {
    title: "Roadmaps",
    text: "Follow a step-by-step learning plan built around your gaps and tick off progress as you go.",
    icon: <IconRoadmap className="size-12" />,
  },
];

function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-[1160px] scroll-mt-[68px] space-y-12 px-6 py-24"
    >
      <SectionHeading
        title="Why SkillBridge?"
        subtitle="Everything you need to see where you stand and where to go next."
      />
      <div className="grid grid-cols-3 gap-6">
        {features.map((f) => (
          <article
            key={f.title}
            className="rounded-2xl border border-line bg-white p-8"
          >
            {f.icon}
            <h3 className="mt-6 text-2xl font-bold leading-[28.8px] text-ink">
              {f.title}
            </h3>
            <p className="mt-[13px] leading-[25.6px] text-muted">{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */

const steps = [
  {
    n: 1,
    title: "Select career",
    text: "Choose the role you are aiming for.",
    bg: "bg-brand",
  },
  {
    n: 2,
    title: "Analyze skills",
    text: "Rate your skills and see your gaps.",
    bg: "bg-[#3b5be9]",
  },
  {
    n: 3,
    title: "Follow roadmap",
    text: "Learn in order and track your progress.",
    bg: "bg-brand-blue",
  },
];

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-[68px] border-y border-line bg-white px-[60px] py-24"
    >
      <div className="mx-auto max-w-[1160px] space-y-12 px-6">
        <SectionHeading
          title="How it works"
          subtitle="Three steps from where you are to where you want to be."
        />
        <div className="relative grid grid-cols-3">
          <div className="absolute left-[16.667%] right-[16.667%] top-[27px] h-0.5 bg-linear-to-r from-brand to-brand-blue" />
          {steps.map((s) => (
            <div
              key={s.n}
              className="relative flex flex-col items-center px-6 text-center"
            >
              <div
                className={`grid size-14 place-items-center rounded-full text-[22px] font-bold text-white shadow-[0_0_0_8px_#fff] ${s.bg}`}
              >
                {s.n}
              </div>
              <h3 className="mt-6 text-2xl font-bold leading-[28.8px] text-ink">
                {s.title}
              </h3>
              <p className="mt-[13px] leading-[25.6px] text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Final CTA ---------------- */

function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-navy px-[60px] py-24">
      <div className="pointer-events-none absolute -top-[143px] left-1/2 -ml-[350px] h-[420px] w-[700px] bg-[radial-gradient(closest-side,rgba(79,70,229,0.5),transparent_70%)]" />
      <div className="relative mx-auto flex max-w-[1160px] flex-col items-center px-6 text-center">
        <h2 className="text-[36px] font-bold leading-[1.2] tracking-[-0.36px] text-white">
          Ready to find your skill gaps?
        </h2>
        <p className="mt-3 max-w-[520px] leading-[25.6px] text-slate-300">
          Create a free account and get your first readiness score in minutes.
        </p>
        <Button to="/register" className="mt-8">
          Get started free
        </Button>
      </div>
    </section>
  );
}