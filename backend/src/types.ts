import { z } from 'zod';


// Ethereum address regex (basic check for 40 hex characters)
// This is a minimal check and doesn't handle checksums.
const ETH_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/; 

// Ethereum signature length (standard ECDSA signature is 65 bytes, or 130 hex characters, plus '0x')
const ETH_SIGNATURE_LENGTH = 132; 

/**
 * Basic check for a valid Ethereum address format (starts with 0x and is 42 chars long).
 */
const isValidEthAddress = (address: string) => {
  return ETH_ADDRESS_REGEX.test(address);
};

/**
 * Basic check for a valid Ethereum signature format (starts with 0x and is 132 chars long).
 */
const isValidEthSignature = (signature: string) => {
  return signature.startsWith('0x') && signature.length === ETH_SIGNATURE_LENGTH;
};

export const ClaimRewardBodySchema = z.object({
    // The 'signature' field must exist and be a string.
    signature: z.string()
      // Refine to check the basic Ethereum signature format
      .refine(isValidEthSignature, {
        message: "Invalid Ethereum signature format. Must be a 0x-prefixed hex string of 132 characters.",
        path: ['signature'],
      }),
      
    // The 'address' field must exist and be a string.
    userAddress: z.string()
      // Refine to check the basic Ethereum address format
      .refine(isValidEthAddress, {
        message: "Invalid Ethereum address format. Must be a 0x-prefixed hex string of 42 characters.",
        path: ['userAddress'], 
      }),
      
  });
  
  // To use this type in your application:
  export type ClaimRewardBody = z.infer<typeof ClaimRewardBodySchema>;