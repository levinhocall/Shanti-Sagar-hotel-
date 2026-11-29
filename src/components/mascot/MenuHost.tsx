import { InteractiveMascot } from './InteractiveMascot';
import { MENU_ITEMS } from '../../data/restaurantData';
import type { DishCue } from './use-mascot-controller';
import type { MascotExpression } from './mascot-expressions';

const expressionByPhase: Record<DishCue['phase'], MascotExpression> = {
  IDLE: 'idle', OBSERVING: 'idle', ANTICIPATING: 'idle',
  REACHING: 'curious', PRESENTING: 'approval', RETURNING: 'idle',
};

export function MenuHost({ cue }: { cue: DishCue }) {
  const dish = MENU_ITEMS.find(item => item.id === cue.id);
  return <aside className="host-wing" aria-label="Illustrated host"
    data-host-phase={cue.phase} data-host-target={dish?.id}>
    <InteractiveMascot expression={expressionByPhase[cue.phase]} target={cue.phase === 'RETURNING' ? null : cue.target} />
    <div className="host-wing-copy">
      <p className="host-caption">Illustrated host</p>
      <p className="host-selection">{dish?.name ?? 'Choose a dish'}</p>
    </div>
  </aside>;
}
