import dreamKit from "@/assets/kit-body-splash-dream.png";
import nuvemKit from "@/assets/kit-nuvem-alegria.png";
import deleiteKit from "@/assets/kit-deleite.png";
import melanciaKit from "@/assets/kit-melancia.webp";
import pesseguraKit from "@/assets/kit-pessegura.webp";
import chocolateCombo from "@/assets/combo-chocolate.webp";
import lilyKit from "@/assets/kit-lily.webp";
import florattaRedKit from "@/assets/kit-floratta-red.webp";

export type PromoProduct = {
  slug: string;
  size?: "large";
  brand: string;
  name: string;
  desc: string;
  oldPrice: string;
  newPrice: string;
  imageSrc: string;
  imageAlt: string;
  launch?: boolean;
  discountLabel?: string;
};

export const promoProducts: PromoProduct[] = [
  {
    slug: "kit-dream",
    size: "large",
    brand: "DREAM",
    name: "Kit Body Splash Dream O Boticário 200 ml (8 itens)",
    desc: "8 fragrâncias delicadas para perfumar o dia a dia com leveza e frescor.",
    oldPrice: "R$ 520,55",
    newPrice: "R$ 0,00",
    imageSrc: dreamKit,
    imageAlt: "Kit Body Splash Dream O Boticário 200 ml (8 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "kit-nuvem",
    brand: "O BOTICÁRIO",
    name: "Kit Nuvem de Alegria (6 itens)",
    desc: "6 itens veganos com toque suave e brilho sutil, ideais para presentear.",
    oldPrice: "R$ 287,40",
    newPrice: "R$ 0,00",
    imageSrc: nuvemKit,
    imageAlt: "Kit Nuvem de Alegria (6 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "kit-deleite",
    brand: "O BOTICÁRIO",
    name: "Kit Cuide-se Bem Deleite (3 itens)",
    desc: "Três cuidados com aroma doce e sensação aconchegante na pele.",
    oldPrice: "R$ 250,33",
    newPrice: "R$ 0,00",
    imageSrc: deleiteKit,
    imageAlt: "Kit Cuide-se Bem Deleite (3 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "kit-melancia",
    brand: "O BOTICÁRIO",
    name: "Kit O Boticário Melancia (7 itens)",
    desc: "7 itens com aroma frutado e um frescor suave que acompanha o dia.",
    oldPrice: "R$ 312,09",
    newPrice: "R$ 0,00",
    imageSrc: melanciaKit,
    imageAlt: "Kit O Boticário Melancia (7 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "kit-pessegura",
    brand: "O BOTICÁRIO",
    name: "Combo Cuide-se Bem Doçura na Pessegura Completo (7 itens)",
    desc: "Combinação delicada com perfume adocicado e toque envolvente.",
    oldPrice: "R$ 378,22",
    newPrice: "R$ 0,00",
    imageSrc: pesseguraKit,
    imageAlt: "Combo Cuide-se Bem Doçura na Pessegura Completo (7 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "combo-chocolate",
    brand: "O BOTICÁRIO",
    name: "Combo Chocolate (4 itens)",
    desc: "4 itens com aroma intenso e irresistível, para um cuidado cheio de charme.",
    oldPrice: "R$ 229,54",
    newPrice: "R$ 0,00",
    imageSrc: chocolateCombo,
    imageAlt: "Combo Chocolate (4 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "kit-lily",
    brand: "O BOTICÁRIO",
    name: "Kit Lily (2 itens)",
    desc: "2 produtos sofisticados com perfume marcante e creme acetinado.",
    oldPrice: "R$ 342,98",
    newPrice: "R$ 0,00",
    imageSrc: lilyKit,
    imageAlt: "Kit Lily (2 itens)",
    launch: true,
    discountLabel: "-90%",
  },
  {
    slug: "kit-floratta-red",
    brand: "O BOTICÁRIO",
    name: "Kit Floratta Red (4 itens)",
    desc: "4 itens com floral envolvente e elegante, com suavidade na medida certa.",
    oldPrice: "R$ 264,61",
    newPrice: "R$ 0,00",
    imageSrc: florattaRedKit,
    imageAlt: "Kit Floratta Red (4 itens)",
    launch: true,
    discountLabel: "-90%",
  },
];
