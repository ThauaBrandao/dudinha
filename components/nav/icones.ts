import {
  BookHeart, Camera, CircleHelp, Gem, Heart, Mail, MapPinned, MoonStar, Sparkles, Star, Ticket,
  type LucideIcon,
} from "lucide-react";
import type { SecaoId } from "@/content/secoes";

export const ICONES: Record<SecaoId, LucideIcon> = {
  capa: Heart,
  historia: BookHeart,
  memorias: Camera,
  motivos: Sparkles,
  lugares: MapPinned,
  quiz: CircleHelp,
  cupons: Ticket,
  sonhos: Star,
  carta: Mail,
  pedido: Gem,
  fim: MoonStar,
};
