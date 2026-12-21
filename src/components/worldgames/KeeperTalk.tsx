import type { ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { Recap } from '../../lib/keeperAdvice';
import type { WorldActivity, WorldSkill } from '../../game/features';
import type { VillagerLook } from '../../game/textures';
import { KEEPER_DRESS, keeperSpriteRow } from '../../game/keeperLooks';
import type { KeeperDef } from './keeper';
import { KeeperDialog } from './KeeperDialog';
import { findActivity } from './registry';
import { SkillMenu } from './SkillMenu';

// A skill's keeper, talking (their advice in a message box) or, once you've
// heard them, their menu with your standing on its cards. Rendered keyed by
// skill, so each keeper's hooks only ever run for their own skill.

export function KeeperTalk({ keeper, look, recap, onAction, onOther }: {
  keeper: KeeperDef;
  look: VillagerLook;
  recap?: Recap;
  onAction: (activityId: string) => void;
  onOther: () => void;
}) {
  const intl = useIntl();
  const advice = keeper.useAdvice(recap);
  const line = [
    advice.recapId && intl.formatMessage({ id: advice.recapId }, advice.values),
    intl.formatMessage({ id: advice.lineId }, advice.values),
  ].filter(Boolean).join(' ');
  return (
    <KeeperDialog
      look={look}
      dress={KEEPER_DRESS[keeper.skill]}
      sprite={keeperSpriteRow(keeper.skill)}
      name={<FormattedMessage id={keeper.nameId} />}
      line={line}
      primary={<FormattedMessage id={advice.actionId} />}
      onPrimary={() => onAction(advice.action)}
      secondary={<FormattedMessage id="world.kvOther" />}
      onSecondary={onOther}
    />
  );
}

/** The skill's menu, with the keeper's notes on its cards — and any the
 *  world adds (the collection you're studying) — and what they'd do next
 *  marked as their suggestion. `start`: the activity you've just left. */
export function KeeperMenu({ keeper, skill, onPick, start, extraBadges = {}, onClose }: {
  keeper: KeeperDef;
  skill: WorldSkill;
  onPick: (a: WorldActivity) => void;
  start?: string;
  extraBadges?: Record<string, ReactNode>;
  onClose?: () => void;
}) {
  const badges = keeper.useBadges();
  // The advice may name one of an activity's modes; the menu lists activities.
  const suggested = findActivity(keeper.useAdvice().action)?.activity.id;
  return <SkillMenu skill={skill} badges={{ ...badges, ...extraBadges }} suggested={suggested} start={start} onPick={onPick} onClose={onClose} />;
}
