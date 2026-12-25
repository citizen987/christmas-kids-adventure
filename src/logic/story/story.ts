import { castClauses, holds, type ConditionContext } from './conditions.ts';
import { EFFECTS, type StoryEvent } from './effects.ts';
import { matches } from './matches.ts';
import { COMPANION, HERO, type Clause, type Scene, type StoryData, type Trigger } from './types.ts';

/** El guion con los papeles repartidos: ya se sabe quién es `yo` y quién `acompanante`. */
export class Story {
  readonly scenes: Scene[];
  private readonly ending: Clause[];

  constructor(data: StoryData, cast: { hero: string; companion: string }) {
    const name = (id: string) => (id === HERO ? cast.hero : id === COMPANION ? cast.companion : id);
    this.scenes = data.scenes.map((s) => ({
      ...s,
      trigger: { ...s.trigger, id: name(s.trigger.id), ...(s.trigger.with && { with: name(s.trigger.with) }) },
      when: castClauses(s.when, name),
      lines: s.lines.map((l) => ({ ...l, who: name(l.who) })),
    }));
    this.ending = castClauses(data.ending, name);
  }

  /** Escenas que responden a algo, se cumplan o no sus condiciones. */
  on(trigger: Trigger): Scene[] {
    return this.scenes.filter((s) => matches(s.trigger, trigger));
  }

  /** La primera que encaje. Las que no se repiten salen una sola vez. */
  find(trigger: Trigger, context: ConditionContext): Scene | undefined {
    return this.on(trigger).find((s) => (s.repeat || !context.state.seen.includes(s.id)) && holds(s.when, context));
  }

  /** Da la escena por vista y aplica sus efectos. */
  run(scene: Scene, { state }: ConditionContext): StoryEvent[] {
    if (!state.seen.includes(scene.id)) state.seen.push(scene.id);
    return scene.effects.flatMap(({ op, arg }) => EFFECTS[op].run(state, arg));
  }

  isOver(context: ConditionContext): boolean {
    return holds(this.ending, context);
  }
}
