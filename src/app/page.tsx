"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, CheckCircle2 } from "lucide-react";

type Project = { id: number; title: string; category: string; description: string; image_url: string };
type Site = { site_name?: string; contact_email?: string; contact_phone?: string; page_content?: Record<string, string>; setup_completed?: boolean; projects?: Project[] };
const fallbackProjects: Project[] = [
  { id: 1, title: "Offshore Platform Upgrade", category: "OFFSHORE · ENGINEERING", description: "", image_url: "https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=900&q=85" },
  { id: 2, title: "Gas Processing Facility", category: "PROCESSING · EPC", description: "", image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=85" },
  { id: 3, title: "Pipeline Infrastructure", category: "PIPELINE · CONSTRUCTION", description: "", image_url: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=85" },
];
export default function Home() {
  const [site, setSite] = useState<Site>({});
  useEffect(() => { fetch("/api/public-site").then((r) => r.ok ? r.json() as Promise<Site> : null).then((value) => { if (value) setSite(value); }).catch(() => undefined); }, []);
  const content = site.page_content ?? {};
  const siteName = site.site_name || "FLOWENEX";
  const projects = site.projects?.length ? site.projects : fallbackProjects;
  return (
    <main>
      {!site.setup_completed && <aside className="setup-warning">Set up PostgreSQL and configure your site at <a href="/setup">/setup</a>.</aside>}
      <header className="site-header"><a className="brand" href="#home"><span className="brand-mark">F</span>{siteName}</a><nav className="main-nav" aria-label="Main navigation">{["Services", "Projects", "About Us", "Industries"].map((item) => <a key={item} href={`#${item.toLowerCase().replaceAll(" ", "-")}`}>{item}</a>)}</nav><a className="header-cta" href="#contact">Get in touch</a></header>
      <section className="hero" id="home"><div className="hero-content"><div className="eyebrow">ENGINEERING EXCELLENCE</div><h1>{content.heroTitle || "Engineering Solutions. Energizing the Future."}</h1><p>{content.heroDescription || "Safe, reliable, high-performance engineering solutions from concept through commissioning and beyond."}</p><div className="hero-actions"><a className="button button-orange" href="#services">Explore services <ArrowRight /></a><a className="text-link" href="#projects">Our projects <ArrowDown /></a></div></div><div className="hero-stats"><div><strong>15+</strong><small>Years of Excellence</small></div><div><strong>120+</strong><small>Projects Delivered</small></div><div><strong>18</strong><small>Countries Served</small></div><div><strong>98%</strong><small>Client Satisfaction</small></div></div></section>
      <section className="intro section-pad" id="about-us"><div className="intro-image"><img src={fallbackProjects[0].image_url} alt="Industrial engineering facility" /></div><div className="intro-copy"><div className="eyebrow eyebrow-dark">WHO WE ARE</div><h2>{content.aboutTitle || "Built on expertise. Driven by possibility."}</h2><p>{content.aboutDescription || "Our multidisciplinary teams partner with clients to deliver projects that perform safely, reliably, and efficiently."}</p><div className="intro-points"><div><CheckCircle2 /> End-to-end project delivery</div><div><CheckCircle2 /> Safety-led at every stage</div></div></div></section>
      <section className="services section-pad" id="services"><div className="section-heading"><h2>{content.servicesTitle || "Integrated solutions. Exceptional outcomes."}</h2></div><div className="service-grid">{["Engineering & Design", "Construction & Installation", "Operations & Maintenance", "Safety & Compliance"].map((name, index) => <article className="service-card" key={name}><span>0{index + 1}</span><h3>{name}</h3><p>Experienced engineering teams focused on reliable project delivery.</p></article>)}</div></section>
      <section className="projects section-pad" id="projects"><div className="section-heading"><h2>{content.projectsTitle || "Proven in the field. Trusted worldwide."}</h2></div><div className="project-grid">{projects.map((project) => <article className="project-card" key={project.id}><img src={project.image_url || fallbackProjects[0].image_url} alt={project.title} /><div className="project-info"><span>{project.category}</span><h3>{project.title}</h3><p>{project.description}</p></div></article>)}</div></section>

      <section className="why section-pad" id="why-choose-us"><h2>{content.whyTitle || "Good engineering is just the beginning."}</h2><p>Safety-led delivery, deep technical experience, and accountable teams.</p></section>
      <section className="industries section-pad" id="industries"><div className="industry-photo" /><div><h2>{content.industriesTitle || "Complex industries. Clear solutions."}</h2><div className="industry-list">{["Oil & Gas", "Energy & Power", "Petrochemical", "Industrial Manufacturing", "Infrastructure", "Renewables"].map((item, index) => <p key={item}>0{index + 1}　{item}</p>)}</div></div></section>
      <section className="careers section-pad" id="careers"><h2>Make an impact that moves the world.</h2><p>Join a team where your work matters.</p><a className="button button-orange" href={`mailto:${site.contact_email || "careers@flowenex.com"}`}>Explore careers</a></section>
      <section className="contact section-pad" id="contact"><h2>Let’s engineer what’s next.</h2><a className="button button-orange" href={`mailto:${site.contact_email || "info@flowenex.com"}`}>Get in touch</a><p>{site.contact_email || "info@flowenex.com"}　{site.contact_phone}</p></section>
      <footer className="footer"><a className="brand footer-brand" href="#home">{siteName}</a><p>© 2025 {siteName}. All rights reserved.</p></footer>
    </main>
  );
}
