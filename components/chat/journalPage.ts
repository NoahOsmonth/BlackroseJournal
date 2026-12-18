/** Colors are scoped to the live journal. Reply ink never drives the toolbar or caret. */
const DAYLIGHT = {
    paper: '#F5F1E6', ink: '#222E3B', secondary: '#4F5C61', rose: '#A74947',
    reply: '#11513F', control: '#285C4C', primary: '#213847', inactive: '#576772',
    rule: '#D7D6CE', outline: '#A8ADA9', ridge: '#B5C3C2', hill: '#829EA0',
    bank: '#4C737A', near: '#354E55', river: '#F5F1E6',
};

const NIGHTFALL = {
    paper: '#141F2B', ink: '#F6F0E3', secondary: '#BCC7CD', rose: '#F6A59A',
    reply: '#9FE2C1', control: '#AFDCC7', primary: '#F6E5C7', inactive: '#A1B0B9',
    rule: '#36404A', outline: '#747975', ridge: '#60748D', hill: '#455E77',
    bank: '#31515D', near: '#182D3D', river: '#D8C69C',
};

export function journalPage(dark: boolean) {
    return dark ? NIGHTFALL : DAYLIGHT;
}

export const writerType = { fontFamily: 'PlusJakartaSansRegular', fontSize: 16, lineHeight: 26 };
export const pineType = { fontFamily: 'PlusJakartaSansSemiBold', fontSize: 17, lineHeight: 27, letterSpacing: -0.12 };
