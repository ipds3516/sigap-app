<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Concerns\HasUniqueStringIds;

trait HasCuid
{
    use HasUniqueStringIds;

    private static int $cuidCounter = 0;

    /**
     * Generate a new 25-character CUID for the model.
     */
    public function newUniqueId(): string
    {
        return static::generateCuid();
    }

    /**
     * Determine if a given value is a valid CUID.
     */
    protected function isValidUniqueId(mixed $value): bool
    {
        return is_string($value) && (bool) preg_match('/^c[0-9a-z]{20,31}$/', $value);
    }

    /**
     * Generate a 25-character collision-resistant CUID string.
     */
    public static function generateCuid(): string
    {
        $timestamp = base_convert((string) (int) (microtime(true) * 1000), 10, 36);
        self::$cuidCounter = (self::$cuidCounter + 1) % 1679616;
        $counter = str_pad(base_convert((string) self::$cuidCounter, 10, 36), 4, '0', STR_PAD_LEFT);
        $entropy = substr(base_convert(bin2hex(random_bytes(8)), 16, 36), 0, 12);

        return substr('c'.$timestamp.$counter.str_pad($entropy, 12, '0', STR_PAD_LEFT), 0, 25);
    }
}
