import { templateRepository } from "./template.repository";
import { NotFoundError, ValidationError } from "../../errors";

export class TemplateService {
  async list(schoolId: string) {
    return templateRepository.findBySchool(schoolId);
  }

  async getById(schoolId: string, id: string) {
    const template = await templateRepository.findByIdAndSchool(id, schoolId);
    if (!template) throw new NotFoundError("ResultTemplate", id);
    return template;
  }

  async getDefault(schoolId: string) {
    return templateRepository.findDefaultBySchool(schoolId);
  }

  /**
   * Create a new template (version 1).
   */
  async create(schoolId: string, data: {
    templateName: string; htmlContent: string; cssContent?: string;
    configJson?: any; isDefault?: boolean;
  }) {
    // Check if template name already exists
    const existing = await templateRepository.findLatestByNameAndSchool(
      data.templateName,
      schoolId
    );
    if (existing) {
      throw new ValidationError(
        `Template '${data.templateName}' already exists. Use update to create a new version.`
      );
    }

    if (data.isDefault) {
      await templateRepository.clearDefault(schoolId);
    }

    return templateRepository.create({
      schoolId,
      templateName: data.templateName,
      templateVersion: 1,
      htmlContent: data.htmlContent,
      cssContent: data.cssContent,
      configJson: data.configJson,
      isDefault: data.isDefault ?? false,
    });
  }

  /**
   * Update a template — creates a NEW VERSION (immutable versioning).
   */
  async update(schoolId: string, id: string, data: {
    htmlContent?: string; cssContent?: string; configJson?: any; isDefault?: boolean;
  }) {
    const existing = await this.getById(schoolId, id);

    if (data.isDefault) {
      await templateRepository.clearDefault(schoolId);
    }

    // Create new version
    return templateRepository.create({
      schoolId,
      templateName: existing.templateName,
      templateVersion: existing.templateVersion + 1,
      htmlContent: data.htmlContent ?? existing.htmlContent,
      cssContent: data.cssContent ?? existing.cssContent ?? undefined,
      configJson: data.configJson ?? existing.configJson ?? undefined,
      isDefault: data.isDefault ?? existing.isDefault,
    });
  }

  async setDefault(schoolId: string, id: string) {
    await this.getById(schoolId, id);
    await templateRepository.clearDefault(schoolId);
    // Manually update the specific template
    const { prisma } = await import("@school-result/db");
    await prisma.resultTemplate.update({
      where: { id },
      data: { isDefault: true },
    });
    return this.getById(schoolId, id);
  }
}

export const templateService = new TemplateService();
