import { ButtonLink } from '#/components/ui/ButtonLink';

export function HistoryNav() {
  return (
    <nav>
      <ButtonLink to='/'>戻る</ButtonLink>
      <ButtonLink to='/history/graph'>技能推移を見る</ButtonLink>
    </nav>
  );
}
