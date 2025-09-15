import React, { useState } from "react";

function generatePassword(phone, shopDomain) {
  const domainParts = shopDomain.split(".");
  const mainDomain = domainParts[0]; // e.g. 'btplshop'

  const domainPart = mainDomain.slice(0, 4);
  const domainPartCap = domainPart.charAt(0).toUpperCase() + domainPart.slice(1);

  const phonePart = phone.slice(0, 6);
  const suffix = "Shop";

  const specialChar1 = "!";
  const specialChar2 = "#";
  const password = `${domainPartCap}${specialChar1}${phonePart}${specialChar2}${suffix}`;
  let encodedPass;
  if (typeof window !== "undefined") {
    encodedPass = window.btoa(unescape(encodeURIComponent(password)));
    console.log('btao password', encodedPass)
  } else {
    encodedPass = Buffer.from(password, "utf-8").toString("base64");
    console.log('Buffer password', encodedPass)
  }
  //const decodedPass = Buffer.from(encodedPass, "base64").toString("utf-8");
  return encodedPass;
}

export default generatePassword;