import { test, expect } from '@playwright/test';
import { BankReconciliationPage } from '../pages/bank-reconciliation.page';

test.describe('Bank Reconciliation - Basic Testing', () => {

  test('should display bank transactions correctly', async ({ page }) => {
    const bankPage = new BankReconciliationPage(page);

    // 1. Navigate to the bank reconciliation page
    await bankPage.navigateTo();

    // 2. Verify the page loads correctly
    await expect(bankPage.dataGrid).toBeVisible();

    // 3. Check that transactions are displayed
    const firstTransaction = await bankPage.getTransactionAtIndex(0);
    expect(firstTransaction.id).toBeTruthy();
    expect(firstTransaction.amount).toBeGreaterThan(0);

    // 4. Verify row count shows correct number
    const totalRowCount = await bankPage.getRowCount();
    expect(totalRowCount).toBe(1000);
  });

  test.skip('live debugging session', async ({ page }) => {
    const bankPage = new BankReconciliationPage(page);
  });
});
