export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const generateSpiritId = (name: string): string => {
  return `${name.toLowerCase().replace(/\s/g, "-")}-${generateId()}`;
};

export const generateDecorationId = (type: string): string => {
  return `${type}-${generateId()}`;
};
