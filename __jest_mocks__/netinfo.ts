export interface NetInfoState {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  type: string;
}

const NetInfo = {
  fetch: jest.fn(async (): Promise<NetInfoState> => ({
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi',
  })),
  addEventListener: jest.fn((_callback: (state: NetInfoState) => void) => {
    return () => {};
  }),
};

export default NetInfo;
