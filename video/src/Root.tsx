import {Composition} from 'remotion';
import {ExistingAd} from './ExistingAd';
import {Launch, LAUNCH_FRAMES} from './launch/Launch';

export const RemotionRoot = () => <>
 <Composition id="SmartNotch-Launch" component={Launch} width={1920} height={1080} fps={30} durationInFrames={LAUNCH_FRAMES} />
 <Composition id="SmartNotch-Edited-Ad" component={ExistingAd} width={1920} height={1080} fps={30} durationInFrames={600} />
</>;
