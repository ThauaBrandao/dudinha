import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <main>
      <Section id="demo" numero={2} titulo="Nossa história" subtitulo="do começo até aqui">
        <Card className="mx-auto max-w-md">
          <p>Texto corrido de exemplo para conferir a tipografia e o contraste.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button>Primário</Button>
            <Button variante="soft">Suave</Button>
            <Button variante="ghost">Fantasma</Button>
          </div>
        </Card>
      </Section>
    </main>
  );
}
