<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username', 50)->nullable()->unique()->after('name');
        });

        $users = DB::table('users')->select(['id', 'email'])->get();
        foreach ($users as $user) {
            $username = in_array($user->email, ['kepala@bpsmojokerto.go.id', 'test@gmail.com'], true)
                ? 'kepala_bps'
                : Str::slug((string) Str::before((string) $user->email, '@'), '_').'_'.$user->id;

            DB::table('users')
                ->where('id', $user->id)
                ->update(['username' => substr($username, 0, 50)]);
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->string('username', 50)->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['username']);
            $table->dropColumn('username');
        });
    }
};
