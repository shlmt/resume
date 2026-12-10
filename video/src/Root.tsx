import {Composition} from 'remotion';
import {BgLoop} from './BgLoop';
export const Root = () => (
  <Composition id="BgLoop" component={BgLoop} durationInFrames={480} fps={30} width={1920} height={1080} />
);
