import { AlertRuleType } from '@/features/alerts/enums/alert-rule-type.enum.js';
import { isRuleTriggered } from '@/features/alerts/lib/is-rule-triggered.js';

describe('isRuleTriggered', () => {
  const rule = (ruleType: AlertRuleType, threshold: number | null, triggered = false) => ({
    ruleType,
    thresholdValue: threshold === null ? null : String(threshold),
    lastTriggeredAt: triggered ? new Date() : null,
  });
  const check = (
    target: ReturnType<typeof rule>,
    previous: number | null,
    current: number,
    previousCurrency = 'PLN',
  ) =>
    isRuleTriggered(
      target,
      { price: previous, currency: previousCurrency },
      { price: current, currency: 'PLN' },
    );

  describe('price below', () => {
    const fresh = rule(AlertRuleType.PRICE_BELOW, 100);
    const used = rule(AlertRuleType.PRICE_BELOW, 100, true);

    it('fires when the price reaches the threshold', () => {
      expect(check(fresh, 120, 100)).toBe(true);
      expect(check(fresh, 120, 101)).toBe(false);
    });

    it('fires for a new rule even if the price was already low', () => {
      expect(check(fresh, 90, 90)).toBe(true);
    });

    it('does not repeat while the price stays low', () => {
      expect(check(used, 90, 80)).toBe(false);
    });

    it('fires again after the price has been above the threshold', () => {
      expect(check(used, 120, 90)).toBe(true);
    });
  });

  describe('percent drop', () => {
    const tenPercent = rule(AlertRuleType.PERCENT_DROP, 10);

    it('compares with the previous price', () => {
      expect(check(tenPercent, 200, 180)).toBe(true);
      expect(check(tenPercent, 200, 181)).toBe(false);
      expect(check(tenPercent, null, 1)).toBe(false);
    });

    it('is not fooled by floating point rounding', () => {
      expect(check(rule(AlertRuleType.PERCENT_DROP, 29), 100, 71)).toBe(true);
      expect(check(rule(AlertRuleType.PERCENT_DROP, 10), 19.9, 17.91)).toBe(true);
    });
  });

  describe('any change', () => {
    const any = rule(AlertRuleType.ANY_CHANGE, null);

    it('fires only when a known price changes', () => {
      expect(check(any, 100, 101)).toBe(true);
      expect(check(any, 100, 100)).toBe(false);
      expect(check(any, null, 100)).toBe(false);
    });
  });

  it('ignores a change of currency', () => {
    expect(check(rule(AlertRuleType.ANY_CHANGE, null), 25, 100, 'EUR')).toBe(false);
    expect(check(rule(AlertRuleType.PRICE_BELOW, 100), 25, 90, 'EUR')).toBe(false);
  });
});
