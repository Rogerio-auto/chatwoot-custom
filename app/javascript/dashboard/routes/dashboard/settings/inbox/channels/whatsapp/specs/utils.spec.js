import {
  classifySignupEvent,
  createMessageHandler,
  initializeFacebook,
  SIGNUP_RESULT,
} from '../utils';

describe('initializeFacebook', () => {
  beforeEach(() => {
    window.FB = {};
    delete window.fbAsyncInit;
  });

  it('waits for the real Meta SDK instead of its temporary loader object', async () => {
    const initialized = initializeFacebook('app-id', 'v22.0');

    expect(window.fbAsyncInit).toBeTypeOf('function');

    window.FB = { init: vi.fn(), login: vi.fn() };
    window.fbAsyncInit();

    await expect(initialized).resolves.toBeUndefined();
    expect(window.FB.init).toHaveBeenCalledWith({
      appId: 'app-id',
      autoLogAppEvents: true,
      xfbml: true,
      version: 'v22.0',
    });
  });

  it('initializes when the SDK is already loaded', async () => {
    window.FB = { init: vi.fn(), login: vi.fn() };

    await initializeFacebook('app-id', 'v22.0');

    expect(window.FB.init).toHaveBeenCalledTimes(1);
  });
});

describe('createMessageHandler', () => {
  it.each([
    'https://www.facebook.com',
    'https://business.facebook.com',
    'https://web.whatsapp.com',
  ])('accepts a documented Meta origin: %s', origin => {
    const handler = vi.fn();
    createMessageHandler(handler)({
      origin,
      data: { type: 'WA_EMBEDDED_SIGNUP', event: 'FINISH', data: {} },
    });

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('ignores an untrusted origin', () => {
    const handler = vi.fn();
    createMessageHandler(handler)({
      origin: 'https://facebook.com.attacker.example',
      data: { type: 'WA_EMBEDDED_SIGNUP', event: 'FINISH', data: {} },
    });

    expect(handler).not.toHaveBeenCalled();
  });
});

describe('classifySignupEvent', () => {
  it('reads the v4 error message nested inside data', () => {
    expect(
      classifySignupEvent({
        event: 'ERROR',
        data: { error_message: 'Número não elegível' },
      })
    ).toEqual({
      type: SIGNUP_RESULT.ERROR,
      errorMessage: 'Número não elegível',
    });
  });
});
