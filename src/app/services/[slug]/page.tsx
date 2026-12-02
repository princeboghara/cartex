import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Truck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SERVICES } from "@/config/company";

export function generateStaticParams() {
  return SERVICES.map((svc) => ({ slug: svc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.title,
    description: service.description,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) notFound();

  const otherServices = SERVICES.filter((s) => s.slug !== service.slug);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        {/* Service Hero */}
        <section className="bg-[#0F2942] py-14 text-white sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/#services"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-[#C87D28]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Transportation Services</span>
            </Link>

            <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
                  CARTEX Service Division
                </p>
                <h1 className="font-heading mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  {service.title}
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-white/85">
                  {service.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href={`/book?service=${encodeURIComponent(service.code)}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D]"
                  >
                    <span>Book {service.shortTitle}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <span>Request Commercial Quote</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/15 shadow-2xl">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities & Ideal Cargo */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="rounded-xl border border-[#0F2942]/10 bg-[#F4F6F8] p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-heading text-2xl font-bold text-[#0F2942]">
                Key Service Capabilities
              </h2>
              <ul className="mt-6 space-y-4">
                {service.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#C87D28]"
                      aria-hidden="true"
                    />
                    <span className="text-sm leading-relaxed text-[#0F2942]/85 sm:text-base">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm sm:p-8 lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                <h2 className="font-heading text-xl font-bold text-[#0F2942]">
                  Ideal Freight Profiles
                </h2>
              </div>
              <ul className="mt-5 space-y-3">
                {service.idealFor.map((useCase) => (
                  <li
                    key={useCase}
                    className="rounded-lg bg-[#F4F6F8] px-4 py-3 text-sm font-medium text-[#0F2942]"
                  >
                    {useCase}
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-[#0F2942]/10 pt-5">
                <Link
                  href={`/book?service=${encodeURIComponent(service.code)}`}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F2942]/90"
                >
                  <span>Proceed to Booking Form</span>
                  <ArrowRight className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Other Services */}
        <section className="border-t border-[#0F2942]/10 bg-[#F4F6F8] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-[#0F2942]">
              Explore Other CARTEX Solutions
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {otherServices.map((item) => (
                <Link
                  key={item.slug}
                  href={`/services/${item.slug}`}
                  className="group rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5 shadow-sm transition-all hover:border-[#C87D28]/50 hover:shadow-md"
                >
                  <h3 className="font-heading text-base font-bold text-[#0F2942] group-hover:text-[#C87D28]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#0F2942]/75">
                    {item.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
