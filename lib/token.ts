import { AccessToken } from "livekit-server-sdk";
import { v4 } from "uuid";

export const createViewerToken = async (hostIdentity: string, identity?: string, name?: string) => {
    let selfIdentity = identity || `viewer-${v4()}`;
    let selfName = name || selfIdentity;

    const token = new AccessToken(
        process.env.LIVEKIT_API_KEY!,
        process.env.LIVEKIT_API_SECRET!,
        {
            identity: selfIdentity,
            name: selfName,
        }
    );

    token.addGrant({
        room: hostIdentity,
        roomJoin: true,
        canPublish: false,
        canPublishData: true,
    });

    return await token.toJwt();
};
