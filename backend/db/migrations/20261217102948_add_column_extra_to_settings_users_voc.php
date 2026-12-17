<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddColumnExtraToSettingsUsersVoc extends AbstractMigration
{
    public function up(): void
    {
        $this->execute("
            ALTER TABLE `settings_users_voc`
            ADD COLUMN `extra` LONGTEXT NULL
        ");
    }
    
    public function down(): void
    {
        $this->execute("
            ALTER TABLE `settings_users_voc`
            DROP COLUMN `extra`
        ");
    }
}
