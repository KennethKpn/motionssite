import HelixRibbonHero from './components/ui/helix-ribbon-hero';
import MarginaliaEducationSkills from './components/ui/marginalia-education-skills';
import { StudioContactSection } from './components/StudioContactSection';
import PushpinTearFooter from './components/ui/pushpin-tear-footer';

export default function App() {
  return (
    <>
      <HelixRibbonHero />
      <MarginaliaEducationSkills />
      <StudioContactSection />
      <PushpinTearFooter sheet="#3C7257" paper="#f4f1ea" paperInk="#0b2f20" />
    </>
  );
}
