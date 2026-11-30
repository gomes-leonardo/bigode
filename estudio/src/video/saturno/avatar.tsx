// O personagem do canal (src/video/personagem/avatar.tsx) com a roupa do Short de Saturno: moletom violeta, calça
// azul-marinho e tênis branco (Saturno é ocre, dourado, creme e bege: nada disso na roupa).
import React from "react";
import { Avatar as AvatarCanal, type Roupa } from "../personagem/avatar";
import { AVATAR } from "./tema";

export { POSES, mistura, type Expr, type Pose } from "../personagem/avatar";
const ROUPA: Roupa = { estilo: "moletom", cor: AVATAR.moletom, sombra: AVATAR.moletomSombra, calca: AVATAR.calca, calcaSombra: AVATAR.calcaSombra, tenis: AVATAR.tenis, sola: AVATAR.sola, aro: AVATAR.aro };
export const Avatar: React.FC<Omit<React.ComponentProps<typeof AvatarCanal>, "roupa">> = (p) => <AvatarCanal {...p} roupa={ROUPA} />;
