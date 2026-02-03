-- AlterTable
ALTER TABLE `AffiliateProfile` ADD COLUMN `consultantId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `Commission` ADD COLUMN `approvedAt` DATETIME(3) NULL,
    ADD COLUMN `approvedBy` VARCHAR(191) NULL,
    ADD COLUMN `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `Lead` ADD COLUMN `availability` ENUM('AVAILABLE', 'REQUESTED', 'APPROVED', 'CONSUMED') NOT NULL DEFAULT 'AVAILABLE',
    ADD COLUMN `commissioned` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `progress` ENUM('NEW', 'CONTACTED', 'NEGOTIATING', 'FINISHED', 'NO_INTEREST') NOT NULL DEFAULT 'NEW';

-- CreateTable
CREATE TABLE `LeadRequest` (
    `id` VARCHAR(191) NOT NULL,
    `consultantId` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `leadId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LeadRequestItem` (
    `id` VARCHAR(191) NOT NULL,
    `leadRequestId` VARCHAR(191) NOT NULL,
    `leadId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `LeadRequestItem_leadRequestId_leadId_key`(`leadRequestId`, `leadId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AffiliateProfile` ADD CONSTRAINT `AffiliateProfile_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `ConsultantProfile`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LeadRequest` ADD CONSTRAINT `LeadRequest_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `ConsultantProfile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LeadRequest` ADD CONSTRAINT `LeadRequest_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `Lead`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LeadRequestItem` ADD CONSTRAINT `LeadRequestItem_leadRequestId_fkey` FOREIGN KEY (`leadRequestId`) REFERENCES `LeadRequest`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LeadRequestItem` ADD CONSTRAINT `LeadRequestItem_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `Lead`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
