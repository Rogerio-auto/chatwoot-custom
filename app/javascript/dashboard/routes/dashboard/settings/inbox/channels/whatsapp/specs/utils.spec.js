import { initializeFacebook } from '../utils';

describe('initializeFacebook', () => {
  beforeEach(() => {
    window.FB = { init: vi.fn() };
    delete window.fbAsyncInit;
  });

  it('waits for Meta to invoke fbAsyncInit instead of a temporary FB loader', async () => {
    const initialized = initializeFacebook('app-id', 'v22.0');

    expect(window.FB.init).not.toHaveBeenCalled();

    window.fbAsyncInit();

    await expect(initialized).resolves.toBeUndefined();
    expect(window.FB.init).toHaveBeenCalledWith({
      appId: 'app-id',
      autoLogAppEvents: true,
      xfbml: true,
      version: 'v22.0',
    });
  });
});
