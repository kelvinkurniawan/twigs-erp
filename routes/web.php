<?php

use App\Http\Controllers\BalanceSheetController;
use App\Http\Controllers\BankAccountController;
use App\Http\Controllers\BusinessCapitalController;
use App\Http\Controllers\CashflowController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FinishedGoodController;
use App\Http\Controllers\FinishedGoodPurchaseController;
use App\Http\Controllers\InventoryReportController;
use App\Http\Controllers\KalkulatorController;
use App\Http\Controllers\OperationalCategoryController;
use App\Http\Controllers\OperationalExpenseController;
use App\Http\Controllers\OtherIncomeController;
use App\Http\Controllers\OtherTransactionController;
use App\Http\Controllers\ProductCategoryController;
use App\Http\Controllers\ProductionController;
use App\Http\Controllers\ProductionVendorController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProfitLossController;
use App\Http\Controllers\ReceivableController;
use App\Http\Controllers\RawMaterialController;
use App\Http\Controllers\RawMaterialPurchaseController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\SaleReturnController;
use App\Http\Controllers\SalesChannelController;
use App\Http\Controllers\SalesReportController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
});

Route::middleware(['auth', 'verified'])->prefix('app')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::post('/profile/store', [ProfileController::class, 'updateStore'])->name('profile.store.update');

    Route::resource('bank-accounts', BankAccountController::class)->only(['index', 'store', 'destroy']);
    Route::resource('business-capital', BusinessCapitalController::class)->only(['index', 'store', 'destroy']);

    Route::resource('operational-categories', OperationalCategoryController::class)->only(['index', 'store', 'destroy']);
    Route::resource('operational-expenses', OperationalExpenseController::class)
        ->parameters(['operational-expenses' => 'cashflow'])
        ->only(['index', 'store', 'destroy']);
    Route::resource('other-transactions', OtherTransactionController::class)
        ->parameters(['other-transactions' => 'cashflow'])
        ->only(['index', 'store', 'destroy']);
    Route::resource('other-incomes', OtherIncomeController::class)
        ->parameters(['other-incomes' => 'cashflow'])
        ->only(['index', 'store', 'destroy']);

    Route::resource('raw-materials', RawMaterialController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('raw-material-purchases', RawMaterialPurchaseController::class)->only(['index', 'store', 'destroy']);
    Route::resource('product-categories', ProductCategoryController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('finished-goods', FinishedGoodController::class)->only(['index', 'show', 'store', 'update', 'destroy']);
    Route::resource('finished-good-purchases', FinishedGoodPurchaseController::class)->only(['index', 'store', 'destroy']);
    Route::resource('productions', ProductionController::class)->only(['index', 'show', 'store', 'update', 'destroy']);
    Route::patch('productions/{production}/complete', [ProductionController::class, 'complete'])->name('productions.complete');
    Route::patch('productions/{production}/cancel', [ProductionController::class, 'cancel'])->name('productions.cancel');
    Route::post('productions/{production}/payments', [ProductionController::class, 'pay'])->name('productions.payments.store');
    Route::patch('productions/{production}/payments/{payment}', [ProductionController::class, 'updatePayment'])->name('productions.payments.update');
    Route::delete('productions/{production}/payments/{payment}', [ProductionController::class, 'destroyPayment'])->name('productions.payments.destroy');
    Route::resource('production-vendors', ProductionVendorController::class)->only(['index', 'store', 'destroy']);

    Route::resource('customers', CustomerController::class)->only(['index', 'store', 'destroy']);
    Route::resource('sales-channels', SalesChannelController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('sales', SaleController::class)->only(['index', 'create', 'show', 'store', 'edit', 'update', 'destroy']);
    Route::post('sales/{sale}/payments', [SaleController::class, 'pay'])->name('sales.payments.store');
    Route::patch('sales/{sale}/payments/{payment}', [SaleController::class, 'updatePayment'])->name('sales.payments.update');
    Route::delete('sales/{sale}/payments/{payment}', [SaleController::class, 'destroyPayment'])->name('sales.payments.destroy');
    Route::get('receivables', ReceivableController::class)->name('receivables.index');
    Route::post('sales/{sale}/returns', [SaleReturnController::class, 'store'])->name('sales.returns.store');
    Route::delete('sales/{sale}/returns/{saleReturn}', [SaleReturnController::class, 'destroy'])->name('sales.returns.destroy');

    Route::get('/cashflows', [CashflowController::class, 'index'])->name('cashflows.index');
    Route::get('/cashflows/{bankAccount}', [CashflowController::class, 'show'])->name('cashflows.show');
    Route::get('/profit-loss', [ProfitLossController::class, 'index'])->name('profit-loss.index');
    Route::get('/balance-sheet', [BalanceSheetController::class, 'index'])->name('balance-sheet.index');
    Route::get('/reports/sales', [SalesReportController::class, 'index'])->name('reports.sales.index');
    Route::get('/reports/sales/products', [SalesReportController::class, 'products'])->name('reports.sales.products');
    Route::get('/reports/sales/{month}', [SalesReportController::class, 'show'])->name('reports.sales.show');
    Route::get('/reports/inventory', [InventoryReportController::class, 'index'])->name('reports.inventory.index');

    Route::get('/kalkulator', [KalkulatorController::class, 'index'])->name('kalkulator.index');
});

require __DIR__.'/auth.php';
