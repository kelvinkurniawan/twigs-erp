<?php

use App\Http\Controllers\BalanceSheetController;
use App\Http\Controllers\BankAccountController;
use App\Http\Controllers\BusinessCapitalController;
use App\Http\Controllers\CashflowController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\FinishedGoodController;
use App\Http\Controllers\FinishedGoodPurchaseController;
use App\Http\Controllers\OperationalCategoryController;
use App\Http\Controllers\OperationalExpenseController;
use App\Http\Controllers\OtherTransactionController;
use App\Http\Controllers\ProductionController;
use App\Http\Controllers\ProductionVendorController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProfitLossController;
use App\Http\Controllers\RawMaterialController;
use App\Http\Controllers\RawMaterialPurchaseController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\SalesChannelController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
});

Route::middleware(['auth', 'verified'])->prefix('app')->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::resource('bank-accounts', BankAccountController::class)->only(['index', 'store', 'destroy']);
    Route::resource('business-capital', BusinessCapitalController::class)->only(['index', 'store', 'destroy']);

    Route::resource('operational-categories', OperationalCategoryController::class)->only(['index', 'store', 'destroy']);
    Route::resource('operational-expenses', OperationalExpenseController::class)
        ->parameters(['operational-expenses' => 'cashflow'])
        ->only(['index', 'store', 'destroy']);
    Route::resource('other-transactions', OtherTransactionController::class)
        ->parameters(['other-transactions' => 'cashflow'])
        ->only(['index', 'store', 'destroy']);

    Route::resource('raw-materials', RawMaterialController::class)->only(['index', 'store', 'destroy']);
    Route::resource('raw-material-purchases', RawMaterialPurchaseController::class)->only(['index', 'store', 'destroy']);
    Route::resource('finished-goods', FinishedGoodController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('finished-good-purchases', FinishedGoodPurchaseController::class)->only(['index', 'store', 'destroy']);
    Route::resource('productions', ProductionController::class)->only(['index', 'show', 'store', 'destroy']);
    Route::patch('productions/{production}/complete', [ProductionController::class, 'complete'])->name('productions.complete');
    Route::patch('productions/{production}/cancel', [ProductionController::class, 'cancel'])->name('productions.cancel');
    Route::patch('productions/{production}/pay', [ProductionController::class, 'pay'])->name('productions.pay');
    Route::resource('production-vendors', ProductionVendorController::class)->only(['index', 'store', 'destroy']);

    Route::resource('customers', CustomerController::class)->only(['index', 'store', 'destroy']);
    Route::resource('sales-channels', SalesChannelController::class)->only(['index', 'store', 'destroy']);
    Route::resource('sales', SaleController::class)->only(['index', 'create', 'store', 'destroy']);

    Route::get('/cashflows', [CashflowController::class, 'index'])->name('cashflows.index');
    Route::get('/profit-loss', [ProfitLossController::class, 'index'])->name('profit-loss.index');
    Route::get('/balance-sheet', [BalanceSheetController::class, 'index'])->name('balance-sheet.index');
});

require __DIR__.'/auth.php';
