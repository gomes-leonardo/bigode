import { CapaJupiter, FIM as FIM_JUPITER, VideoJupiter } from "./video/jupiter/Video";
import { CapaDedos1, CapaDedos2, CapaDedos3, FIM as FIM_DEDOS, VideoDedos } from "./video/dedos/Video";
import { CapaGrito, FIM as FIM_GRITO, VideoGrito } from "./video/grito/Video";
import { CapaMosca1, CapaMosca2, CapaMosca3, FIM as FIM_MOSCA, VideoMosca } from "./video/mosca/Video";
import { CapaBanho1, CapaBanho2, CapaBanho3, FIM as FIM_BANHO, VideoBanho } from "./video/banho/Video";
import { CapaCabelo1, CapaCabelo2, CapaCabelo3, FIM as FIM_CABELO, VideoCabelo } from "./video/cabelo/Video";
import { CapaPulmoes1, CapaPulmoes2, CapaPulmoes3, FIM as FIM_PULMOES, VideoPulmoes } from "./video/pulmoes/Video";
import { CapaLagartixa1, CapaLagartixa2, CapaLagartixa3, FIM as FIM_LAGARTIXA, VideoLagartixa } from "./video/lagartixa/Video";
import { CapaChiclete1, CapaChiclete2, CapaChiclete3, FIM as FIM_CHICLETE, VideoChiclete } from "./video/chiclete/Video";
import { CapaPontos1, CapaPontos2, CapaPontos3, FIM as FIM_PONTOS, VideoPontos } from "./video/pontos/Video";
import { CapaFarpa1, CapaFarpa2, CapaFarpa3, FIM as FIM_FARPA, VideoFarpa } from "./video/farpa/Video";
import { CapaSoneca1, CapaSoneca2, CapaSoneca3, FIM as FIM_SONECA, VideoSoneca } from "./video/soneca/Video";
import { CapaSonecaV21, CapaSonecaV22, CapaSonecaV23, FIM as FIM_SONECA2, VideoSonecaV2 } from "./video/soneca2/Video";
import { CapaSonecaV31, CapaSonecaV32, CapaSonecaV33, FIM as FIM_SONECA3, VideoSonecaV3 } from "./video/soneca3/Video";
import { CapaOlho1, CapaOlho2, CapaOlho3, FIM as FIM_OLHO, VideoOlho } from "./video/olho/Video";
import { CapaEspirro1, CapaEspirro2, CapaEspirro3, FIM as FIM_ESPIRRO, VideoEspirro } from "./video/espirro/Video";
import { CapaBanhoQuente1, CapaBanhoQuente2, CapaBanhoQuente3, FIM as FIM_BANHOQ, VideoBanhoQuente } from "./video/banhoquente/Video";
import { CapaRoerUnha1, CapaRoerUnha2, CapaRoerUnha3, FIM as FIM_ROER, VideoRoerUnha } from "./video/roerunha/Video";
import { CapaDormirDeLado1, CapaDormirDeLado2, CapaDormirDeLado3, FIM as FIM_LADO, VideoDormirDeLado } from "./video/dormirdelado/Video";
import { CapaMosquito1, CapaMosquito2, CapaMosquito3, FIM as FIM_MOSQ, VideoMosquito } from "./video/mosquito/Video";
import { CapaPalito1, CapaPalito2, CapaPalito3, FIM as FIM_PALITO, QuadroPalito, VideoPalito } from "./video/palitodente/Video";
import { CapaRespirar1, CapaRespirar2, CapaRespirar3, FIM as FIM_RESPIRAR, QuadroRespirar, VideoRespirar } from "./video/respirarboca/Video";
import { CapaPontas1, CapaPontas2, CapaPontas3, FIM as FIM_PONTAS, VideoPontas } from "./video/pontas/Video";
import { CapaPeloEncravado1, CapaPeloEncravado2, CapaPeloEncravado3, FIM as FIM_PELO, VideoPeloEncravado } from "./video/peloencravado/Video";
import { CapaSegurarXixi1, CapaSegurarXixi2, CapaSegurarXixi3, FIM as FIM_XIXI, VideoSegurarXixi } from "./video/segurarxixi/Video";
import { CapaMcflurry1, CapaMcflurry2, CapaMcflurry3, FIM as FIM_MCFLURRY, VideoMcflurry } from "./video/mcflurry/Video";
import { CapaCachorro1, CapaCachorro2, CapaCachorro3, FIM as FIM_CACHORRO, VideoCachorro } from "./video/cachorro/Video";
import { CapaPapel, FIM as FIM_PAPEL, VideoPapel } from "./video/papel/Video";
import { CapaGalio, FIM as FIM_GALIO, VideoGalio } from "./video/galio/Video";
import { CapaChuva, FIM as FIM_CHUVA, VideoChuva } from "./video/chuva/Video";
import { CapaOxigenio, FIM as FIM_OXIGENIO, VideoOxigenio } from "./video/oxigenio/Video";
import { CapaTerra, FIM as FIM_TERRA, VideoTerra } from "./video/terra/Video";
import { CapaCrescer, FIM as FIM_CRESCER, VideoCrescer } from "./video/crescer/Video";
import { QiThumb } from "./longo/qi/thumb";
import { CapaPlanetas, FIM as FIM_PLANETAS, VideoPlanetas } from "./video/planetas/Video";
import { CAPITULOS, FRAMES_COMPLETO, QiCap, QiCompleto } from "./longo/qi";
import React from "react";
import { Composition, Still } from "remotion";
import { FPS, H, W } from "./estilo";
import { Folha } from "./fase1/Folha";
import { DURACAO_TESTE_ROSTO, TesteRosto } from "./fase1/TesteRosto";
import { DURACAO_TESTE_MANUSEIO, TesteManuseio } from "./fase2/TesteManuseio";
import { Folha2 } from "./fase2/Folha";
import { DURACAO_ELENCO, FolhaElenco } from "./fase3/Folha";
import { CENARIOS_FASE4, Fase4Quadro } from "./fase4/Cenarios";
import { DURACAO_TESTE_CAMERA, TesteCamera } from "./fase5/TesteCamera";
import { FIM as FIM_CARTAO, VideoCartao } from "./video/cartao/Video";
import { FIM as FIM_GTA, VideoGta } from "./video/gta/Video";
import { ThumbGta } from "./video/gta/Thumb";
import { FIM as FIM_DEDO, VideoDedo } from "./video/dedo/Video";
import { FolhaRelogios } from "./video/relogio/Folha";
import { FIM as FIM_RELOGIO, VideoRelogio } from "./video/relogio/Video";
import { FIM as FIM_GTAMUNDO, VideoGtaMundo } from "./video/gtamundo/Video";
import { FIM as FIM_SOM, VideoSom } from "./video/som/Video";
import { CapaCoracao, FIM as FIM_CORACAO, VideoCoracao } from "./video/coracao/Video";
import { CapaPato, FIM as FIM_PATO, VideoPato } from "./video/pato/Video";
import { CapaSexto, FIM as FIM_SEXTO, VideoSexto } from "./video/sexto/Video";
import { CapaPix, FIM as FIM_PIX, VideoPix } from "./video/pix/Video";
import { CapaPulo, FIM as FIM_PULO, VideoPulo } from "./video/pulo/Video";
import { CapaBaratas, FIM as FIM_BARATAS, VideoBaratas } from "./video/baratas/Video";
import { CapaEmpregos, FIM as FIM_EMPREGOS, VideoEmpregos } from "./video/empregos/Video";
import { CapaBomba, FIM as FIM_BOMBA, VideoBomba } from "./video/bomba/Video";
import { FolhaAvatarSaturno } from "./video/saturno/teste";
import { CapaSaturno, FIM as FIM_SATURNO, VideoSaturno } from "./video/saturno/Video";
import { CapaSaturno3, FIM as FIM_SATURNO3, VideoSaturno3 } from "./video/saturno2/Video";
import { CapaLua2, FIM as FIM_LUA2, VideoLua2 } from "./video/lua/Video";
import { CapaDormir, FIM as FIM_DORMIR, VideoDormir } from "./video/dormir/Video";
import { CapaMandela, FIM as FIM_MANDELA, VideoMandela } from "./video/mandela/Video";
import { ComposicoesKit } from "./kit/Referencias";
import { ReferenciasNanquim } from "./kit/ReferenciasNanquim";
import { CapaSol, FIM as FIM_SOL, VideoSol } from "./video/sol/Video";
import { CapaBuraco, FIM as FIM_BURACO, VideoBuraco } from "./video/buraco/Video";
import { CapaBuraco2, FIM as FIM_BURACO2, VideoBuraco2 } from "./video/buraco2/Video";
import { CapaBuraco3, FIM as FIM_BURACO3, VideoBuraco3 } from "./video/buraco3/Video";

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Fase1Folha" component={Folha} width={W} height={H} />
    <Composition id="Fase1Rosto" component={TesteRosto} durationInFrames={DURACAO_TESTE_ROSTO} fps={FPS} width={W} height={H} />
    <Still id="Fase2Folha" component={Folha2} width={W} height={H} />
    <Still id="Fase3Elenco" component={FolhaElenco} width={W} height={H} />
    <Composition id="Fase3ElencoVivo" component={FolhaElenco} durationInFrames={DURACAO_ELENCO} fps={FPS} width={W} height={H} />
    {Object.keys(CENARIOS_FASE4).map((c) => (
      <React.Fragment key={c}>
        <Composition id={`Fase4-${c}`} component={Fase4Quadro} defaultProps={{ cenario: c, ancoras: false }} durationInFrames={90} fps={FPS} width={W} height={H} />
        <Composition id={`Fase4A-${c}`} component={Fase4Quadro} defaultProps={{ cenario: c, ancoras: true }} durationInFrames={90} fps={FPS} width={W} height={H} />
      </React.Fragment>
    ))}
    <Still id="ThumbGTA-A" component={ThumbGta} defaultProps={{ variante: "A" as const }} width={W} height={H} />
    <Still id="ThumbGTA-B" component={ThumbGta} defaultProps={{ variante: "B" as const }} width={W} height={H} />
    <Composition id="Relogio1010" component={VideoRelogio} durationInFrames={FIM_RELOGIO} fps={30} width={1080} height={1920} />
    <Composition id="SextoSentido" component={VideoSexto} durationInFrames={FIM_SEXTO} fps={30} width={1080} height={1920} />
    <Still id="SextoCapa" component={CapaSexto} width={1080} height={1920} />
    <Composition id="PixSemInternet" component={VideoPix} durationInFrames={FIM_PIX} fps={30} width={1080} height={1920} />
    <Still id="PixCapa" component={CapaPix} width={1080} height={1920} />
    <Composition id="PuloPlaneta" component={VideoPulo} durationInFrames={FIM_PULO} fps={30} width={1080} height={1920} />
    <Still id="PuloCapa" component={CapaPulo} width={1080} height={1920} />
    <Composition id="BaratasExtintas" component={VideoBaratas} durationInFrames={FIM_BARATAS} fps={30} width={1080} height={1920} />
    <Still id="BaratasCapa" component={CapaBaratas} width={1080} height={1920} />
    <Composition id="IAEmpregos" component={VideoEmpregos} durationInFrames={FIM_EMPREGOS} fps={30} width={1080} height={1920} />
    <Still id="IAEmpregosCapa" component={CapaEmpregos} width={1080} height={1920} />
    <Composition id="BombaSol" component={VideoBomba} durationInFrames={FIM_BOMBA} fps={30} width={1080} height={1920} />
    <Still id="BombaSolCapa" component={CapaBomba} width={1080} height={1920} />
    <Still id="SaturnoAvatar" component={FolhaAvatarSaturno} width={1080} height={1920} />
    <Composition id="Saturno" component={VideoSaturno} durationInFrames={FIM_SATURNO} fps={30} width={1080} height={1920} />
    <Still id="SaturnoCapa" component={CapaSaturno} width={1080} height={1920} />
    <Composition id="SaturnoV3" component={VideoSaturno3} durationInFrames={FIM_SATURNO3} fps={30} width={1080} height={1920} />
    <Still id="SaturnoV3Capa" component={CapaSaturno3} width={1080} height={1920} />
    <Composition id="LuaV2" component={VideoLua2} durationInFrames={FIM_LUA2} fps={30} width={1080} height={1920} />
    <Still id="LuaV2Capa" component={CapaLua2} width={1080} height={1920} />
    <Composition id="Dormir" component={VideoDormir} durationInFrames={FIM_DORMIR} fps={30} width={1080} height={1920} />
    <Still id="DormirCapa" component={CapaDormir} width={1080} height={1920} />
    <Composition id="Mandela" component={VideoMandela} durationInFrames={FIM_MANDELA} fps={30} width={1080} height={1920} />
    <Still id="MandelaCapa" component={CapaMandela} width={1080} height={1920} />
    <Composition id="PatoMetade" component={VideoPato} durationInFrames={FIM_PATO} fps={30} width={1080} height={1920} />
    <Still id="PatoCapa" component={CapaPato} width={1080} height={1920} />
    <Composition id="Coracao20" component={VideoCoracao} durationInFrames={FIM_CORACAO} fps={30} width={1080} height={1920} />
    <Still id="CoracaoCapa" component={CapaCoracao} width={1080} height={1920} />
    <Composition id="SomReal" component={VideoSom} durationInFrames={FIM_SOM} fps={30} width={1080} height={1920} />
    <Composition id="GtaMundo" component={VideoGtaMundo} durationInFrames={FIM_GTAMUNDO} fps={30} width={1080} height={1920} />
    <Still id="RelogioFolha" component={FolhaRelogios} width={1080} height={1920} />
    <Composition id="DedoEstala" component={VideoDedo} durationInFrames={FIM_DEDO} fps={24} width={1080} height={1920} />
    <Composition id="CodigosGTA" component={VideoGta} defaultProps={{ legenda: true }} durationInFrames={FIM_GTA + 24} fps={FPS} width={W} height={H} />
    <Composition id="CartaoInfinito" component={VideoCartao} defaultProps={{ legenda: true }} durationInFrames={FIM_CARTAO + 24} fps={FPS} width={W} height={H} />
    <Composition id="Fase5Camera" component={TesteCamera} defaultProps={{ hud: true }} durationInFrames={DURACAO_TESTE_CAMERA} fps={FPS} width={W} height={H} />
    <Composition id="Fase5CameraLimpo" component={TesteCamera} defaultProps={{ hud: false }} durationInFrames={DURACAO_TESTE_CAMERA} fps={FPS} width={W} height={H} />
    <Composition id="Fase2Manuseio" component={TesteManuseio} durationInFrames={DURACAO_TESTE_MANUSEIO} fps={FPS} width={W} height={H} />
    <ComposicoesKit />
    <ReferenciasNanquim />
    <Composition id="SolExplodisse" component={VideoSol} durationInFrames={FIM_SOL} fps={30} width={1080} height={1920} />
    <Still id="SolCapa" component={CapaSol} width={1080} height={1920} />
    <Composition id="BuracoJapao" component={VideoBuraco} durationInFrames={FIM_BURACO} fps={30} width={1080} height={1920} />
    <Still id="BuracoCapa" component={CapaBuraco} width={1080} height={1920} />
    <Composition id="BuracoV2" component={VideoBuraco2} durationInFrames={FIM_BURACO2} fps={30} width={1080} height={1920} />
    <Still id="BuracoV2Capa" component={CapaBuraco2} width={1080} height={1920} />
    <Composition id="BuracoV3" component={VideoBuraco3} durationInFrames={FIM_BURACO3} fps={30} width={1080} height={1920} />
    <Still id="BuracoV3Capa" component={CapaBuraco3} width={1080} height={1920} />
    {CAPITULOS.map((c, i) => <Composition key={c.id} id={`QiCap${i + 1}`} component={QiCap} defaultProps={{ n: i + 1 }} durationInFrames={c.frames} fps={30} width={1920} height={1080} />)}
    <Still id="QiThumb" component={QiThumb} width={1280} height={720} />
    <Composition id="Planetas" component={VideoPlanetas} durationInFrames={FIM_PLANETAS} fps={30} width={1080} height={1920} />
    <Still id="PlanetasCapa" component={CapaPlanetas} width={1080} height={1920} />
    <Composition id="Crescer" component={VideoCrescer} durationInFrames={FIM_CRESCER} fps={30} width={1080} height={1920} />
    <Still id="CrescerCapa" component={CapaCrescer} width={1080} height={1920} />
    <Composition id="Terra" component={VideoTerra} durationInFrames={FIM_TERRA} fps={30} width={1080} height={1920} />
    <Still id="TerraCapa" component={CapaTerra} width={1080} height={1920} />
    <Composition id="Oxigenio" component={VideoOxigenio} durationInFrames={FIM_OXIGENIO} fps={30} width={1080} height={1920} />
    <Still id="OxigenioCapa" component={CapaOxigenio} width={1080} height={1920} />
    <Composition id="Chuva" component={VideoChuva} durationInFrames={FIM_CHUVA} fps={30} width={1080} height={1920} />
    <Still id="ChuvaCapa" component={CapaChuva} width={1080} height={1920} />
    <Composition id="Galio" component={VideoGalio} durationInFrames={FIM_GALIO} fps={30} width={1080} height={1920} />
    <Still id="GalioCapa" component={CapaGalio} width={1080} height={1920} />
    <Composition id="Papel" component={VideoPapel} durationInFrames={FIM_PAPEL} fps={30} width={1080} height={1920} />
    <Still id="PapelCapa" component={CapaPapel} width={1080} height={1920} />
    <Composition id="Jupiter" component={VideoJupiter} durationInFrames={FIM_JUPITER} fps={30} width={1080} height={1920} />
    <Still id="JupiterCapa" component={CapaJupiter} width={1080} height={1920} />
    <Composition id="Dedos" component={VideoDedos} durationInFrames={FIM_DEDOS} fps={30} width={1080} height={1920} />
    <Still id="DedosCapa1" component={CapaDedos1} width={1080} height={1920} />
    <Still id="DedosCapa2" component={CapaDedos2} width={1080} height={1920} />
    <Still id="DedosCapa3" component={CapaDedos3} width={1080} height={1920} />
    <Composition id="Grito" component={VideoGrito} durationInFrames={FIM_GRITO} fps={30} width={1080} height={1920} />
    <Still id="GritoCapa" component={CapaGrito} width={1080} height={1920} />
    <Composition id="Mosca" component={VideoMosca} durationInFrames={FIM_MOSCA} fps={30} width={1080} height={1920} />
    <Still id="MoscaCapa1" component={CapaMosca1} width={1080} height={1920} />
    <Still id="MoscaCapa2" component={CapaMosca2} width={1080} height={1920} />
    <Still id="MoscaCapa3" component={CapaMosca3} width={1080} height={1920} />
    <Composition id="Cachorro" component={VideoCachorro} durationInFrames={FIM_CACHORRO} fps={30} width={1080} height={1920} />
    <Still id="CachorroCapa1" component={CapaCachorro1} width={1080} height={1920} />
    <Still id="CachorroCapa2" component={CapaCachorro2} width={1080} height={1920} />
    <Still id="CachorroCapa3" component={CapaCachorro3} width={1080} height={1920} />
    <Composition id="Banho" component={VideoBanho} durationInFrames={FIM_BANHO} fps={30} width={1080} height={1920} />
    <Still id="BanhoCapa1" component={CapaBanho1} width={1080} height={1920} />
    <Still id="BanhoCapa2" component={CapaBanho2} width={1080} height={1920} />
    <Still id="BanhoCapa3" component={CapaBanho3} width={1080} height={1920} />
    <Composition id="Cabelo" component={VideoCabelo} durationInFrames={FIM_CABELO} fps={30} width={1080} height={1920} />
    <Still id="CabeloCapa1" component={CapaCabelo1} width={1080} height={1920} />
    <Still id="CabeloCapa2" component={CapaCabelo2} width={1080} height={1920} />
    <Still id="CabeloCapa3" component={CapaCabelo3} width={1080} height={1920} />
    <Composition id="Pulmoes" component={VideoPulmoes} durationInFrames={FIM_PULMOES} fps={30} width={1080} height={1920} />
    <Still id="PulmoesCapa1" component={CapaPulmoes1} width={1080} height={1920} />
    <Still id="PulmoesCapa2" component={CapaPulmoes2} width={1080} height={1920} />
    <Still id="PulmoesCapa3" component={CapaPulmoes3} width={1080} height={1920} />
    <Composition id="Lagartixa" component={VideoLagartixa} durationInFrames={FIM_LAGARTIXA} fps={30} width={1080} height={1920} />
    <Still id="LagartixaCapa1" component={CapaLagartixa1} width={1080} height={1920} />
    <Still id="LagartixaCapa2" component={CapaLagartixa2} width={1080} height={1920} />
    <Still id="LagartixaCapa3" component={CapaLagartixa3} width={1080} height={1920} />
    <Composition id="Chiclete" component={VideoChiclete} durationInFrames={FIM_CHICLETE} fps={30} width={1080} height={1920} />
    <Still id="ChicleteCapa1" component={CapaChiclete1} width={1080} height={1920} />
    <Still id="ChicleteCapa2" component={CapaChiclete2} width={1080} height={1920} />
    <Still id="ChicleteCapa3" component={CapaChiclete3} width={1080} height={1920} />
    <Composition id="Pontos" component={VideoPontos} durationInFrames={FIM_PONTOS} fps={30} width={1080} height={1920} />
    <Still id="PontosCapa1" component={CapaPontos1} width={1080} height={1920} />
    <Still id="PontosCapa2" component={CapaPontos2} width={1080} height={1920} />
    <Still id="PontosCapa3" component={CapaPontos3} width={1080} height={1920} />
    <Composition id="Mcflurry" component={VideoMcflurry} durationInFrames={FIM_MCFLURRY} fps={30} width={1080} height={1920} />
    <Still id="McflurryCapa1" component={CapaMcflurry1} width={1080} height={1920} />
    <Still id="McflurryCapa2" component={CapaMcflurry2} width={1080} height={1920} />
    <Still id="McflurryCapa3" component={CapaMcflurry3} width={1080} height={1920} />
    <Composition id="Farpa" component={VideoFarpa} durationInFrames={FIM_FARPA} fps={30} width={1080} height={1920} />
    <Still id="FarpaCapa1" component={CapaFarpa1} width={1080} height={1920} />
    <Still id="FarpaCapa2" component={CapaFarpa2} width={1080} height={1920} />
    <Still id="FarpaCapa3" component={CapaFarpa3} width={1080} height={1920} />
    <Composition id="Soneca" component={VideoSoneca} durationInFrames={FIM_SONECA} fps={30} width={1080} height={1920} />
    <Still id="SonecaCapa1" component={CapaSoneca1} width={1080} height={1920} />
    <Still id="SonecaCapa2" component={CapaSoneca2} width={1080} height={1920} />
    <Still id="SonecaCapa3" component={CapaSoneca3} width={1080} height={1920} />
    <Composition id="SonecaV2" component={VideoSonecaV2} durationInFrames={FIM_SONECA2} fps={30} width={1080} height={1920} />
    <Still id="SonecaV2Capa1" component={CapaSonecaV21} width={1080} height={1920} />
    <Still id="SonecaV2Capa2" component={CapaSonecaV22} width={1080} height={1920} />
    <Still id="SonecaV2Capa3" component={CapaSonecaV23} width={1080} height={1920} />
    <Composition id="SonecaV3" component={VideoSonecaV3} durationInFrames={FIM_SONECA3} fps={30} width={1080} height={1920} />
    <Still id="SonecaV3Capa1" component={CapaSonecaV31} width={1080} height={1920} />
    <Still id="SonecaV3Capa2" component={CapaSonecaV32} width={1080} height={1920} />
    <Still id="SonecaV3Capa3" component={CapaSonecaV33} width={1080} height={1920} />
    <Composition id="Olho" component={VideoOlho} durationInFrames={FIM_OLHO} fps={30} width={1080} height={1920} />
    <Still id="OlhoCapa1" component={CapaOlho1} width={1080} height={1920} />
    <Still id="OlhoCapa2" component={CapaOlho2} width={1080} height={1920} />
    <Still id="OlhoCapa3" component={CapaOlho3} width={1080} height={1920} />
    <Composition id="Espirro" component={VideoEspirro} durationInFrames={FIM_ESPIRRO} fps={30} width={1080} height={1920} />
    <Still id="EspirroCapa1" component={CapaEspirro1} width={1080} height={1920} />
    <Still id="EspirroCapa2" component={CapaEspirro2} width={1080} height={1920} />
    <Still id="EspirroCapa3" component={CapaEspirro3} width={1080} height={1920} />
    <Composition id="BanhoQuente" component={VideoBanhoQuente} durationInFrames={FIM_BANHOQ} fps={60} width={1080} height={1920} />
    <Still id="BanhoQuenteCapa1" component={CapaBanhoQuente1} width={1080} height={1920} />
    <Still id="BanhoQuenteCapa2" component={CapaBanhoQuente2} width={1080} height={1920} />
    <Still id="BanhoQuenteCapa3" component={CapaBanhoQuente3} width={1080} height={1920} />
    <Composition id="RoerUnha" component={VideoRoerUnha} durationInFrames={FIM_ROER} fps={60} width={1080} height={1920} />
    <Still id="RoerUnhaCapa1" component={CapaRoerUnha1} width={1080} height={1920} />
    <Still id="RoerUnhaCapa2" component={CapaRoerUnha2} width={1080} height={1920} />
    <Still id="RoerUnhaCapa3" component={CapaRoerUnha3} width={1080} height={1920} />
    <Composition id="SegurarXixi" component={VideoSegurarXixi} durationInFrames={FIM_XIXI} fps={60} width={1080} height={1920} />
    <Still id="SegurarXixiCapa1" component={CapaSegurarXixi1} width={1080} height={1920} />
    <Still id="SegurarXixiCapa2" component={CapaSegurarXixi2} width={1080} height={1920} />
    <Still id="SegurarXixiCapa3" component={CapaSegurarXixi3} width={1080} height={1920} />
    <Composition id="DormirDeLado" component={VideoDormirDeLado} durationInFrames={FIM_LADO} fps={60} width={1080} height={1920} />
    <Still id="DormirDeLadoCapa1" component={CapaDormirDeLado1} width={1080} height={1920} />
    <Still id="DormirDeLadoCapa2" component={CapaDormirDeLado2} width={1080} height={1920} />
    <Still id="DormirDeLadoCapa3" component={CapaDormirDeLado3} width={1080} height={1920} />
    <Composition id="PeloEncravado" component={VideoPeloEncravado} durationInFrames={FIM_PELO} fps={60} width={1080} height={1920} />
    <Still id="PeloEncravadoCapa1" component={CapaPeloEncravado1} width={1080} height={1920} />
    <Still id="PeloEncravadoCapa2" component={CapaPeloEncravado2} width={1080} height={1920} />
    <Still id="PeloEncravadoCapa3" component={CapaPeloEncravado3} width={1080} height={1920} />
    <Composition id="Mosquito" component={VideoMosquito} durationInFrames={FIM_MOSQ} fps={60} width={1080} height={1920} />
    <Still id="MosquitoCapa1" component={CapaMosquito1} width={1080} height={1920} />
    <Still id="MosquitoCapa2" component={CapaMosquito2} width={1080} height={1920} />
    <Still id="MosquitoCapa3" component={CapaMosquito3} width={1080} height={1920} />
    <Composition id="Pontas" component={VideoPontas} durationInFrames={FIM_PONTAS} fps={60} width={1080} height={1920} />
    <Still id="PontasCapa1" component={CapaPontas1} width={1080} height={1920} />
    <Still id="PontasCapa2" component={CapaPontas2} width={1080} height={1920} />
    <Still id="PontasCapa3" component={CapaPontas3} width={1080} height={1920} />
    <Composition id="PalitoDente" component={VideoPalito} durationInFrames={FIM_PALITO} fps={60} width={1080} height={1920} />
    <Composition id="PalitoDenteQuadro" component={QuadroPalito} durationInFrames={FIM_PALITO} fps={60} width={1080} height={1920} />
    <Still id="PalitoDenteCapa1" component={CapaPalito1} width={1080} height={1920} />
    <Still id="PalitoDenteCapa2" component={CapaPalito2} width={1080} height={1920} />
    <Still id="PalitoDenteCapa3" component={CapaPalito3} width={1080} height={1920} />
    <Composition id="RespirarBoca" component={VideoRespirar} durationInFrames={FIM_RESPIRAR} fps={60} width={1080} height={1920} />
    <Composition id="RespirarBocaQuadro" component={QuadroRespirar} durationInFrames={FIM_RESPIRAR} fps={60} width={1080} height={1920} />
    <Still id="RespirarBocaCapa1" component={CapaRespirar1} width={1080} height={1920} />
    <Still id="RespirarBocaCapa2" component={CapaRespirar2} width={1080} height={1920} />
    <Still id="RespirarBocaCapa3" component={CapaRespirar3} width={1080} height={1920} />
    <Composition id="QiCompleto" component={QiCompleto} durationInFrames={FRAMES_COMPLETO} fps={30} width={1920} height={1080} />
  </>
);
