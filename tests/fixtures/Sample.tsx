import React from "react";

const styles = {
  box: {
    marginLeft: 12,
    paddingRight: 8
  }
};

export function Sample() {
  return (
    <div className="ml-4 text-left md:pr-6">
      <p>مرحبا</p>
      <p>السعر: $25.00</p>
      <p dir="auto">السعر: $25.00</p>
    </div>
  );
}
