import { Page, Locator, expect } from '@playwright/test';

export class BankReconciliationPage {
  readonly page: Page;
  readonly dataGrid: Locator;
  readonly rowCount: Locator;
  readonly loadingIndicator: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dataGrid = page.locator('[data-testid="transactions-grid"]');
    this.rowCount = page.locator('[data-testid="row-count"]');
    this.loadingIndicator = page.locator('[data-testid="loading"]');
  }

  navigateTo = async () => {
    await this.page.goto('/bank-reconciliation');
    await expect(this.dataGrid).toBeVisible();
    //await this.page.waitForTimeout(2000);
    await this.dataGrid.locator('[data-index="0"]').waitFor({ state: 'visible' });
  }

  getRowCount = async (): Promise<number> => {
    // Wait for the transaction grid to be visible
    await expect(this.dataGrid).toBeVisible();
    // Use browser DOM API to calculate total row count from virtual scroller
    const totalRows = await this.page.evaluate(() => {
      const ROW_HEIGHT = 56; // Fixed row height 
      const virtualScroller = document.querySelector('.virtual-scroller') as HTMLElement;
      if (virtualScroller && virtualScroller.style.height) {
        const heightString = virtualScroller.style.height;
        const heightPx = parseInt(heightString);
        if (!isNaN(heightPx)) {
          return Math.ceil(heightPx / ROW_HEIGHT);
        }
      }
      return 0;
    });
    console.log(`Total rows in transactions grid: ${totalRows}`);
    return totalRows;
  }
  getTransactionAtIndex = async (index: number) => {
    // TODO: Get the transaction data from the specified row
    // HINT: Use [data-rowindex="${index}"] to find the row
    const row = await this.dataGrid.locator(`[data-index="${index}"]`);
    await expect(row).toBeVisible();
    const id = await row.locator('[data-field="id"]').textContent();
    const date = await row.locator('[data-field="date"]').textContent();
    const description = await row.locator('[data-field="description"]').textContent();
    const amount = await row.locator('[data-field="amount"]').textContent();
    const currency = await row.locator('[data-field="currency"]').textContent();
    const status = await row.locator('[data-field="status"]').textContent();

    return {
      id: id?.trim() || '',
      date: date?.trim() || '',
      description: description?.trim() || '',
      amount: Number((amount || '').replace(/[^0-9.-]/g, '')),
      category: currency?.trim() || '',
      status: (status?.trim() || 'pending') as 'pending' | 'reconciled' | 'disputed'
    };
  }

  editTransactionAmount = async (transactionId: string, newAmount: number): Promise<void> => {
    const row = await this.getTransactionRow(transactionId);
    const amountCell = row.locator('[data-field="amount"]');

    await amountCell.dblclick();

    const editInput = amountCell.locator('input');
    await expect(editInput).toBeVisible();

    await editInput.fill(newAmount.toString());
    await editInput.press('Enter');

    await expect(editInput).toBeHidden();
  }

  getTransactionRow = async (transactionId: string): Promise<Locator> => {
    const visibleRow = this.dataGrid.locator(`[data-id="${transactionId}"]`);
    const isVisible = await visibleRow.isVisible().catch(() => false);

    if (isVisible) {
      return visibleRow;
    }

    await this.scrollToTransaction(transactionId);
    await expect(visibleRow).toBeVisible();
    return visibleRow;
  }

  scrollToTransaction = async (transactionId: string): Promise<void> => {
    const gridContainer = this.dataGrid.locator('.MuiDataGrid-virtualScroller');
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const targetRow = this.dataGrid.locator(`[data-id="${transactionId}"]`);
      const isVisible = await targetRow.isVisible().catch(() => false);

      if (isVisible) {
        return;
      }

      await gridContainer.evaluate((element) => {
        element.scrollTop += element.clientHeight / 2;
      });

      await this.page.waitForTimeout(200);
      attempts++;
    }

    throw new Error(`Transaction ${transactionId} not found after scrolling`);
  }


}
