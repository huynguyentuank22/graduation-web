export const adminPageSizes = [25,50,100,125,150];
export const adminPageSize = value => adminPageSizes.includes(Number(value)) ? Number(value) : 25;
