// O personagem do canal na Lua: o rosto fixo de sempre, de jaqueta ciano (tema.ts)
import React from "react";
import { Avatar as AvatarCanal } from "../personagem/avatar";
import { ROUPA } from "./tema";
export { POSES, mistura, type Expr, type Pose } from "../personagem/avatar";

export const Avatar: React.FC<Omit<React.ComponentProps<typeof AvatarCanal>, "roupa">> = (p) => <AvatarCanal {...p} roupa={ROUPA} />;
