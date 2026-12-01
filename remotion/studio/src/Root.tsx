import React from "react";
import { Composition, Still } from "remotion";
import { FPS } from "./lib/ui";
import { PASSWORD_HASH_FRAMES, PasswordHash } from "./videos/password-hash/PasswordHash";
import { INT_MAX_FRAMES, IntMax } from "./videos/int-max/IntMax";
import { IntMaxThumb } from "./videos/int-max/Thumb";
import { CPU_SECOND_FRAMES, CpuSecond } from "./videos/cpu-second/CpuSecond";
import { LOADING_BARS_FRAMES, LoadingBars } from "./videos/loading-bars/LoadingBars";
import { ARIANE_5_FRAMES, Ariane5 } from "./videos/ariane-5/Ariane5";
import { FPGA_FRAMES, Fpga } from "./videos/fpga/Fpga";
import { FRAME_PACING_FRAMES, FramePacing } from "./videos/frame-pacing/FramePacing";
import { AI_IMAGE_NUMBERS_FRAMES, AiImageNumbers } from "./videos/ai-image-numbers/AiImageNumbers";
import { RANDOM_SEED_FRAMES, RandomSeed } from "./videos/random-seed/RandomSeed";
import { DELETED_FILES_FRAMES, DeletedFiles } from "./videos/deleted-files/DeletedFiles";
import { KEYBOARD_MATRIX_FRAMES, KeyboardMatrix } from "./videos/keyboard-matrix/KeyboardMatrix";
import { LocationNoGps, LOCATION_NO_GPS_FRAMES } from "./videos/location-no-gps/LocationNoGps";
import { FloatPointThree, FLOAT_POINT_THREE_FRAMES } from "./videos/float-point-three/FloatPointThree";
import { CoyoteTime, COYOTE_TIME_FRAMES } from "./videos/coyote-time/CoyoteTime";
import { AiTemperature, AI_TEMPERATURE_FRAMES } from "./videos/ai-temperature/AiTemperature";
import { MicrowaveWifi, MICROWAVE_WIFI_FRAMES } from "./videos/microwave-wifi/MicrowaveWifi";
import { Quartz32768, QUARTZ_32768_FRAMES } from "./videos/quartz-32768/Quartz32768";
import { ChromeProcesses, CHROME_PROCESSES_FRAMES } from "./videos/chrome-processes/ChromeProcesses";
import { LeapSecond, LEAP_SECOND_FRAMES } from "./videos/leap-second/LeapSecond";
import { QrDamage, QR_DAMAGE_FRAMES } from "./videos/qr-damage/QrDamage";
import { TERABYTE_931_FRAMES, Terabyte931 } from "./videos/terabyte-931/Terabyte931";

// One <Composition> per video. id = backlog slug in PascalCase.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PasswordHash" component={PasswordHash} durationInFrames={PASSWORD_HASH_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Terabyte931" component={Terabyte931} durationInFrames={TERABYTE_931_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="CpuSecond" component={CpuSecond} durationInFrames={CPU_SECOND_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="LoadingBars" component={LoadingBars} durationInFrames={LOADING_BARS_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Ariane5" component={Ariane5} durationInFrames={ARIANE_5_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Fpga" component={Fpga} durationInFrames={FPGA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="FramePacing" component={FramePacing} durationInFrames={FRAME_PACING_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="AiImageNumbers" component={AiImageNumbers} durationInFrames={AI_IMAGE_NUMBERS_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="RandomSeed" component={RandomSeed} durationInFrames={RANDOM_SEED_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="DeletedFiles" component={DeletedFiles} durationInFrames={DELETED_FILES_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="KeyboardMatrix" component={KeyboardMatrix} durationInFrames={KEYBOARD_MATRIX_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="LocationNoGps" component={LocationNoGps} durationInFrames={LOCATION_NO_GPS_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="FloatPointThree" component={FloatPointThree} durationInFrames={FLOAT_POINT_THREE_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="CoyoteTime" component={CoyoteTime} durationInFrames={COYOTE_TIME_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="AiTemperature" component={AiTemperature} durationInFrames={AI_TEMPERATURE_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="MicrowaveWifi" component={MicrowaveWifi} durationInFrames={MICROWAVE_WIFI_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Quartz32768" component={Quartz32768} durationInFrames={QUARTZ_32768_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ChromeProcesses" component={ChromeProcesses} durationInFrames={CHROME_PROCESSES_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="LeapSecond" component={LeapSecond} durationInFrames={LEAP_SECOND_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="QrDamage" component={QrDamage} durationInFrames={QR_DAMAGE_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* long-form (16:9) */}
    <Composition id="IntMax" component={IntMax} durationInFrames={INT_MAX_FRAMES} fps={FPS} width={1920} height={1080} />
    <Still id="IntMaxThumb" component={IntMaxThumb} width={1280} height={720} />
  </>
);
