import { SectionHeading } from "@/components/ui/section-heading";
import { ProjectShowcase } from "./project-showcase";
import { ProjectLab } from "./project-lab";
import { featuredProjects, projects } from "@/data/resume";

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-24 px-6 py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="chapter 3 · the proof"
          title="What I have built"
          description="From RAG search to neuro-evolution game agents: applied ML and full-stack, one project at a time."
        />

        <div>
          {featuredProjects.map((project, i) => (
            <ProjectShowcase key={project.slug} project={project} index={i} />
          ))}
        </div>
        <ProjectLab projects={projects} />
      </div>
    </section>
  );
}
