/**
 * Issues found in the code:
 * 1. `getPriority` function is recreated on every render, causing unnecessary overhead.
 * 2. Wrong variable `lhsPriority` used in filter instead of `balancePriority`, leads to bugs.
 * 3. Filter logic is inverted — it keeps balances with amount ≤ 0, but it should exclude them.
 * 4. Sort comparator does not return 0 when priorities are equal, causing unstable sort.
 * 5. `prices` is included in useMemo dependencies unnecessarily, leading to extra recomputations.
 * 6. `formattedBalances` is computed but never used, wasting processing time.
 * 7. Using array index as React key can cause rendering issues; unique keys should be used.
 * 8. The rendered rows are not memoized, causing re-renders every time.
 * 9. `blockchain` property missing from WalletBalance interface, causing type inconsistencies.
 * 10. No handling for missing prices, multiplication with undefined can cause NaN values.
 */

// Fix code
interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string; // Added blockchain since it's used in code
}
interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

interface Props extends BoxProps {}

const getPriority = (blockchain: string): number => {
  // Moved outside component to avoid recreating function every render
  switch (blockchain) {
    case 'Osmosis': return 100;
    case 'Ethereum': return 50;
    case 'Arbitrum': return 30;
    case 'Zilliqa': return 20;
    case 'Neo': return 20;
    default: return -99;
  }
};

const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  const sortedBalances = React.useMemo(() => {
    return balances
      .filter((balance) => {
        const priority = getPriority(balance.blockchain);
        // Fix: filter only balances with valid priority and positive amount
        return priority > -99 && balance.amount > 0;
      })
      .sort((a, b) => {
        const leftPriority = getPriority(a.blockchain);
        const rightPriority = getPriority(b.blockchain);
        // Fix: return 0 when priorities are equal for stable sorting
        if (leftPriority > rightPriority) return -1;
        if (leftPriority < rightPriority) return 1;
        return 0;
      });
  }, [balances]); // Removed prices from dependencies to avoid unnecessary recomputing

  const formattedBalances: FormattedWalletBalance[] = React.useMemo(() => {
    // Format amount once and reuse it later
    return sortedBalances.map((balance) => ({
      ...balance,
      formatted: balance.amount.toFixed(),
    }));
  }, [sortedBalances]);

  const rows = React.useMemo(() => {
    return formattedBalances.map((balance) => {
      // Handle missing price by defaulting to 0 to avoid NaN
      const price = prices[balance.currency] ?? 0;
      const usdValue = price * balance.amount;

      return (
        <WalletRow
          // Use unique key instead of index for better React performance
          key={`${balance.currency}-${balance.blockchain}`}
          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={balance.formatted}
          className={classes.row}
        />
      );
    });
  }, [formattedBalances, prices]); // Memoize rows to prevent unnecessary rerenders

  return <div {...rest}>{rows}</div>;
};
