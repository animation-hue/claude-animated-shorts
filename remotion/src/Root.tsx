import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaShort, VASA_FRAMES } from "./videos/vasa/Vasa";
import { RikshawShort, RIKSHAW_FRAMES } from "./videos/rikshaw/Rikshaw";
import { InjectionShort, INJECTION_FRAMES } from "./videos/injection/Injection";
import { FriendsShort, FRIENDS_FRAMES } from "./videos/friends/Friends";
import { KarelaFilm, KARELA_FRAMES } from "./videos/karela/Karela";
import { SamosaFilm, SAMOSA_FRAMES } from "./videos/samosa/Samosa";
import { BandKamraFilm, BANDKAMRA_FRAMES } from "./videos/bandkamra/BandKamra";
import { BandKamraEp2, EP2_FRAMES } from "./videos/bandkamra/BandKamraEp2";
import { GharArt, GHAR_FRAMES } from "./videos/gharmein/GharArt";
import { GharFilm, FILM_FRAMES } from "./videos/gharmein/GharFilm";
import { GharTest, TEST_FRAMES } from "./videos/gharmein/GharTest";
import { GharBoard, GHAR_FRAMES as GHAR_BOARD_FRAMES } from "./videos/gharmein/GharBoard";
import { BandKamraShort1, BandKamraShort2, BandKamraShort3, BandKamraShort4, BandKamraShort5, BandKamraShort6, SHORT1_FRAMES, SHORT2_FRAMES, SHORT3_FRAMES, SHORT4_FRAMES, SHORT5_FRAMES, SHORT6_FRAMES } from "./videos/bandkamra/BandKamraShorts";

export const Root: React.FC = () => (
  <>
    <Composition id="VasaShort" component={VasaShort} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
    {/* final 2K export: native 1440x2560 (Remotion needs integer output sizes, so --scale 1.3333 on 1080x1920 is refused) */}
    <Composition id="VasaShort2K" component={VasaShort} durationInFrames={VASA_FRAMES} fps={30} width={1440} height={2560} />
    <Composition id="RikshawShort" component={RikshawShort} durationInFrames={RIKSHAW_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RikshawShort2K" component={RikshawShort} durationInFrames={RIKSHAW_FRAMES} fps={30} width={1440} height={2560} />
    <Composition id="InjectionShort" component={InjectionShort} durationInFrames={INJECTION_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="InjectionShort2K" component={InjectionShort} durationInFrames={INJECTION_FRAMES} fps={30} width={1440} height={2560} />
    <Composition id="FriendsShort" component={FriendsShort} durationInFrames={FRIENDS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FriendsShort2K" component={FriendsShort} durationInFrames={FRIENDS_FRAMES} fps={30} width={1440} height={2560} />
    <Composition id="KarelaFilm" component={KarelaFilm} durationInFrames={KARELA_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="KarelaFilm2K" component={KarelaFilm} durationInFrames={KARELA_FRAMES} fps={24} width={2560} height={1440} />
    <Composition id="SamosaFilm" component={SamosaFilm} durationInFrames={SAMOSA_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="SamosaFilm2K" component={SamosaFilm} durationInFrames={SAMOSA_FRAMES} fps={24} width={2560} height={1440} />
    <Composition id="BandKamraFilm" component={BandKamraFilm} durationInFrames={BANDKAMRA_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="BandKamraEp2" component={BandKamraEp2} durationInFrames={EP2_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="BandKamraEp22K" component={BandKamraEp2} durationInFrames={EP2_FRAMES} fps={24} width={2560} height={1440} />
    <Composition id="BandKamraFilm2K" component={BandKamraFilm} durationInFrames={BANDKAMRA_FRAMES} fps={24} width={2560} height={1440} />
    <Composition id="BandKamraShort1" component={BandKamraShort1} durationInFrames={SHORT1_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="BandKamraShort2" component={BandKamraShort2} durationInFrames={SHORT2_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="BandKamraShort3" component={BandKamraShort3} durationInFrames={SHORT3_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="BandKamraShort4" component={BandKamraShort4} durationInFrames={SHORT4_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="BandKamraShort5" component={BandKamraShort5} durationInFrames={SHORT5_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="BandKamraShort6" component={BandKamraShort6} durationInFrames={SHORT6_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="GharArt" component={GharArt} durationInFrames={GHAR_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="GharFilm" component={GharFilm} durationInFrames={FILM_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="GharFilm2K" component={GharFilm} durationInFrames={FILM_FRAMES} fps={24} width={2560} height={1440} />
    <Composition id="GharTest" component={GharTest} durationInFrames={TEST_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="GharBoard" component={GharBoard} durationInFrames={GHAR_BOARD_FRAMES} fps={24} width={1920} height={1080} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
