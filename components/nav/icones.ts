import {
  BookHeart, Camera, CircleHelp, Gem, Gift, Heart, Mail, MapPinned, MoonStar, Sparkles, Star, Ticket,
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
  sonhos: Star,
  carta: Mail,
  estante: Gift,
  vales: Ticket,
  pedido: Gem,
  fim: MoonStar,
};
