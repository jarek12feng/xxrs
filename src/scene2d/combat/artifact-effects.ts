import type { CombatArt } from '../../combat';
import type { CombatPhase } from './sequence';
/** Visual choreography only. Rules and saved state never depend on these profiles. */
export interface ArtifactEffect {
  shape: 'seal' | 'sword' | 'pearl';
  color: string;
  flight: Record<CombatPhase, string>;
  impactAura: string;
  ray?: boolean;
}
export const artifactEffects: Partial<Record<CombatArt, ArtifactEffect>> = {
  sealAnchor: {
    shape:'seal', color:'#b9f0ed',
    flight:{approach:'translate(100%,-55%) scale(1.3)',strike:'translate(210%,-60%) scale(2)',impact:'translate(210%,40%) scale(2)',return:'none'},
    impactAura:'translate(50%,35%) scale(1.5,.8)',
  },
  tideCut: {
    shape:'sword', color:'#9edfeb',
    flight:{approach:'translate(40%,-35%) rotate(-25deg)',strike:'translate(250%,20%) rotate(8deg) scale(1.5)',impact:'translate(250%,20%) rotate(8deg) scale(1.5)',return:'none'},
    impactAura:'translate(45%,10%) rotate(-15deg)',
  },
  pearlReflect: {
    shape:'pearl', color:'#ddd5ff', ray:true,
    flight:{approach:'translate(30%,-55%) scale(1.2)',strike:'translate(30%,-55%) scale(1.2)',impact:'translate(30%,-55%) scale(1.2)',return:'none'},
    impactAura:'translate(-15%,-20%)',
  },
};
