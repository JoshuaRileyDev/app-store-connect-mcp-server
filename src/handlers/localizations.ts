import { AppStoreConnectClient } from '../services/index.js';
import { 
  ListAppStoreVersionLocalizationsResponse, 
  AppStoreVersionLocalizationResponse,
  AppStoreVersionLocalizationUpdateRequest,
  AppStoreVersionLocalizationField,
  ListAppStoreVersionsResponse,
  AppStoreVersionCreateRequest,
  AppStoreVersionResponse
} from '../types/index.js';
import { validateRequired, sanitizeLimit } from '../utils/index.js';

export class LocalizationHandlers {
  constructor(private client: AppStoreConnectClient) {}

  async listAppStoreVersions(args: {
    appId: string;
    limit?: number;
    filter?: {
      platform?: string;
      versionString?: string;
      appStoreState?: string;
    };
  }): Promise<ListAppStoreVersionsResponse> {
    const { appId, limit = 100, filter } = args;
    
    validateRequired(args, ['appId']);
    
    const params: Record<string, any> = {
      limit: sanitizeLimit(limit),
      'filter[app]': appId
    };
    
    if (filter?.platform) {
      params['filter[platform]'] = filter.platform;
    }
    
    if (filter?.versionString) {
      params['filter[versionString]'] = filter.versionString;
    }
    
    if (filter?.appStoreState) {
      params['filter[appStoreState]'] = filter.appStoreState;
    }
    
    return this.client.get<ListAppStoreVersionsResponse>(
      '/appStoreVersions',
      params
    );
  }

  async listAppStoreVersionLocalizations(args: {
    appStoreVersionId: string;
    limit?: number;
  }): Promise<ListAppStoreVersionLocalizationsResponse> {
    const { appStoreVersionId, limit = 100 } = args;
    
    validateRequired(args, ['appStoreVersionId']);
    
    const params: Record<string, any> = {
      limit: sanitizeLimit(limit)
    };
    
    return this.client.get<ListAppStoreVersionLocalizationsResponse>(
      `/appStoreVersions/${appStoreVersionId}/appStoreVersionLocalizations`,
      params
    );
  }

  async getAppStoreVersionLocalization(args: {
    localizationId: string;
  }): Promise<AppStoreVersionLocalizationResponse> {
    const { localizationId } = args;
    
    validateRequired(args, ['localizationId']);
    
    return this.client.get<AppStoreVersionLocalizationResponse>(
      `/appStoreVersionLocalizations/${localizationId}`
    );
  }

  async updateAppStoreVersionLocalization(args: {
    localizationId: string;
    field: AppStoreVersionLocalizationField;
    value: string;
  }): Promise<AppStoreVersionLocalizationResponse> {
    const { localizationId, field, value } = args;
    
    validateRequired(args, ['localizationId', 'field', 'value']);
    
    // Validate field
    const validFields: AppStoreVersionLocalizationField[] = [
      'description', 'keywords', 'marketingUrl', 
      'promotionalText', 'supportUrl', 'whatsNew'
    ];
    
    if (!validFields.includes(field)) {
      throw new Error(`Invalid field: ${field}. Must be one of: ${validFields.join(', ')}`);
    }
    
    const requestData: AppStoreVersionLocalizationUpdateRequest = {
      data: {
        type: 'appStoreVersionLocalizations',
        id: localizationId,
        attributes: {
          [field]: value
        }
      }
    };
    
    return this.client.patch<AppStoreVersionLocalizationResponse>(
      `/appStoreVersionLocalizations/${localizationId}`,
      requestData
    );
  }

  async listAppInfoLocalizations(args: {
    appInfoId: string;
    limit?: number;
  }): Promise<any> {
    const { appInfoId, limit = 100 } = args;
    validateRequired(args, ['appInfoId']);
    const params: Record<string, any> = { limit: sanitizeLimit(limit) };
    return this.client.get(`/appInfos/${appInfoId}/appInfoLocalizations`, params);
  }

  async updateAppInfoLocalization(args: {
    appInfoLocalizationId: string;
    field: string;
    value: string;
  }): Promise<any> {
    const { appInfoLocalizationId, field, value } = args;
    validateRequired(args, ['appInfoLocalizationId', 'field', 'value']);
    const validFields = ['name', 'subtitle', 'privacyPolicyUrl', 'privacyChoicesUrl', 'privacyPolicyText'];
    if (!validFields.includes(field)) {
      throw new Error(`Invalid field: ${field}. Must be one of: ${validFields.join(', ')}`);
    }
    const requestData = {
      data: {
        type: 'appInfoLocalizations' as const,
        id: appInfoLocalizationId,
        attributes: { [field]: value }
      }
    };
    return this.client.patch(`/appInfoLocalizations/${appInfoLocalizationId}`, requestData);
  }

  async createAppStoreVersionLocalization(args: {
    appStoreVersionId: string;
    locale: string;
    description?: string;
    keywords?: string;
    marketingUrl?: string;
    promotionalText?: string;
    supportUrl?: string;
    whatsNew?: string;
  }): Promise<any> {
    const { appStoreVersionId, locale, description, keywords, marketingUrl, promotionalText, supportUrl, whatsNew } = args;
    validateRequired(args, ['appStoreVersionId', 'locale']);
    const attributes: Record<string, string> = { locale };
    if (description) attributes.description = description;
    if (keywords) attributes.keywords = keywords;
    if (marketingUrl) attributes.marketingUrl = marketingUrl;
    if (promotionalText) attributes.promotionalText = promotionalText;
    if (supportUrl) attributes.supportUrl = supportUrl;
    if (whatsNew) attributes.whatsNew = whatsNew;
    const requestData = {
      data: {
        type: 'appStoreVersionLocalizations' as const,
        attributes,
        relationships: {
          appStoreVersion: { data: { type: 'appStoreVersions' as const, id: appStoreVersionId } }
        }
      }
    };
    return this.client.post('/appStoreVersionLocalizations', requestData);
  }

  async createAppInfoLocalization(args: {
    appInfoId: string;
    locale: string;
    name?: string;
    subtitle?: string;
    privacyPolicyUrl?: string;
    privacyChoicesUrl?: string;
    privacyPolicyText?: string;
  }): Promise<any> {
    const { appInfoId, locale, name, subtitle, privacyPolicyUrl, privacyChoicesUrl, privacyPolicyText } = args;
    validateRequired(args, ['appInfoId', 'locale']);
    const attributes: Record<string, string> = { locale };
    if (name) attributes.name = name;
    if (subtitle) attributes.subtitle = subtitle;
    if (privacyPolicyUrl) attributes.privacyPolicyUrl = privacyPolicyUrl;
    if (privacyChoicesUrl) attributes.privacyChoicesUrl = privacyChoicesUrl;
    if (privacyPolicyText) attributes.privacyPolicyText = privacyPolicyText;
    const requestData = {
      data: {
        type: 'appInfoLocalizations' as const,
        attributes,
        relationships: {
          appInfo: { data: { type: 'appInfos' as const, id: appInfoId } }
        }
      }
    };
    return this.client.post('/appInfoLocalizations', requestData);
  }

  async createAppStoreVersion(args: {
    appId: string;
    platform: 'IOS' | 'MAC_OS' | 'TV_OS' | 'VISION_OS';
    versionString: string;
    copyright?: string;
    releaseType?: 'MANUAL' | 'AFTER_APPROVAL' | 'SCHEDULED';
    earliestReleaseDate?: string;
    buildId?: string;
  }): Promise<AppStoreVersionResponse> {
    const { 
      appId, 
      platform, 
      versionString, 
      copyright, 
      releaseType, 
      earliestReleaseDate,
      buildId 
    } = args;
    
    validateRequired(args, ['appId', 'platform', 'versionString']);
    
    // Validate version string format
    const versionRegex = /^\d+\.\d+(\.\d+)?$/;
    if (!versionRegex.test(versionString)) {
      throw new Error('Version string must be in format X.Y or X.Y.Z (e.g., 1.0 or 1.0.0)');
    }
    
    // Validate release date if provided
    if (earliestReleaseDate) {
      const date = new Date(earliestReleaseDate);
      if (isNaN(date.getTime())) {
        throw new Error('Invalid release date format. Use ISO 8601 format (e.g., 2024-01-01T00:00:00Z)');
      }
      if (releaseType !== 'SCHEDULED') {
        throw new Error('earliestReleaseDate can only be set when releaseType is SCHEDULED');
      }
    }
    
    const requestData: AppStoreVersionCreateRequest = {
      data: {
        type: 'appStoreVersions',
        attributes: {
          platform,
          versionString,
          ...(copyright && { copyright }),
          ...(releaseType && { releaseType }),
          ...(earliestReleaseDate && { earliestReleaseDate })
        },
        relationships: {
          app: {
            data: {
              type: 'apps',
              id: appId
            }
          },
          ...(buildId && {
            build: {
              data: {
                type: 'builds',
                id: buildId
              }
            }
          })
        }
      }
    };
    
    return this.client.post<AppStoreVersionResponse>(
      '/appStoreVersions',
      requestData
    );
  }
}