"use strict";

// Integer ids (e.g. keys from a merchant's own database) must be accepted by
// every gateway method that places an id in a request path, while the
// path-traversal guard keeps rejecting every other non-string value.
//
// Each id argument of a method is exercised on its own, with every other id
// argument set to a valid string, so one id's validation cannot mask another's.

const fs = require("fs");
const path = require("path");

const VALID_ID = "valid_id";
const libDir = path.join(__dirname, "../../../lib/braintree");

// [gateway file, class name, method, (gateway, ...ids) => call, number of id
// arguments, optional id positions that are skipped when falsy]
const methods = [
  [
    "address_gateway",
    "AddressGateway",
    "create",
    (g, a) => g.create({ customerId: a }),
    1,
  ],
  [
    "address_gateway",
    "AddressGateway",
    "delete",
    (g, a, b) => g.delete(a, b),
    2,
  ],
  ["address_gateway", "AddressGateway", "find", (g, a, b) => g.find(a, b), 2],
  [
    "address_gateway",
    "AddressGateway",
    "update",
    (g, a, b) => g.update(a, b, {}),
    2,
  ],
  [
    "credit_card_gateway",
    "CreditCardGateway",
    "delete",
    (g, a) => g.delete(a),
    1,
  ],
  ["credit_card_gateway", "CreditCardGateway", "find", (g, a) => g.find(a), 1],
  [
    "credit_card_gateway",
    "CreditCardGateway",
    "fromNonce",
    (g, a) => g.fromNonce(a),
    1,
  ],
  [
    "credit_card_gateway",
    "CreditCardGateway",
    "update",
    (g, a) => g.update(a, {}),
    1,
  ],
  [
    "credit_card_verification_gateway",
    "CreditCardVerificationGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  ["customer_gateway", "CustomerGateway", "delete", (g, a) => g.delete(a), 1],
  [
    "customer_gateway",
    "CustomerGateway",
    "find",
    (g, a, b) => g.find(a, b),
    2,
    // associationFilterId is only validated (and only used in the URL) when truthy
    [1],
  ],
  [
    "customer_gateway",
    "CustomerGateway",
    "update",
    (g, a) => g.update(a, {}),
    1,
  ],
  ["dispute_gateway", "DisputeGateway", "accept", (g, a) => g.accept(a), 1],
  [
    "dispute_gateway",
    "DisputeGateway",
    "addFileEvidence",
    (g, a) => g.addFileEvidence(a, "document_id"),
    1,
  ],
  [
    "dispute_gateway",
    "DisputeGateway",
    "addTextEvidence",
    (g, a) => g.addTextEvidence(a, "some evidence"),
    1,
  ],
  ["dispute_gateway", "DisputeGateway", "finalize", (g, a) => g.finalize(a), 1],
  ["dispute_gateway", "DisputeGateway", "find", (g, a) => g.find(a), 1],
  [
    "dispute_gateway",
    "DisputeGateway",
    "removeEvidence",
    (g, a, b) => g.removeEvidence(a, b),
    2,
  ],
  [
    "merchant_account_gateway",
    "MerchantAccountGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "payment_method_gateway",
    "PaymentMethodGateway",
    "delete",
    (g, a) => g.delete(a),
    1,
  ],
  [
    "payment_method_gateway",
    "PaymentMethodGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "payment_method_gateway",
    "PaymentMethodGateway",
    "update",
    (g, a) => g.update(a, {}),
    1,
  ],
  [
    "payment_method_nonce_gateway",
    "PaymentMethodNonceGateway",
    "create",
    (g, a) => g.create(a, {}),
    1,
  ],
  [
    "payment_method_nonce_gateway",
    "PaymentMethodNonceGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "paypal_account_gateway",
    "PayPalAccountGateway",
    "delete",
    (g, a) => g.delete(a),
    1,
  ],
  [
    "paypal_account_gateway",
    "PayPalAccountGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "paypal_account_gateway",
    "PayPalAccountGateway",
    "update",
    (g, a) => g.update(a, {}),
    1,
  ],
  ["plan_gateway", "PlanGateway", "find", (g, a) => g.find(a), 1],
  ["plan_gateway", "PlanGateway", "update", (g, a) => g.update(a, {}), 1],
  [
    "sepa_direct_debit_account_gateway",
    "SepaDirectDebitAccountGateway",
    "delete",
    (g, a) => g.delete(a),
    1,
  ],
  [
    "sepa_direct_debit_account_gateway",
    "SepaDirectDebitAccountGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "subscription_gateway",
    "SubscriptionGateway",
    "cancel",
    (g, a) => g.cancel(a),
    1,
  ],
  [
    "subscription_gateway",
    "SubscriptionGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "subscription_gateway",
    "SubscriptionGateway",
    "update",
    (g, a) => g.update(a, {}),
    1,
  ],
  [
    "testing_gateway",
    "TestingGateway",
    "settlementOperationWithEnvironmentCheck",
    (g, a) => g.settlementOperationWithEnvironmentCheck(a, "settle"),
    1,
  ],
  ["testing_gateway", "TestingGateway", "settle", (g, a) => g.settle(a), 1],
  [
    "testing_gateway",
    "TestingGateway",
    "settlementPending",
    (g, a) => g.settlementPending(a),
    1,
  ],
  [
    "testing_gateway",
    "TestingGateway",
    "settlementConfirm",
    (g, a) => g.settlementConfirm(a),
    1,
  ],
  [
    "testing_gateway",
    "TestingGateway",
    "settlementDecline",
    (g, a) => g.settlementDecline(a),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "adjustAuthorization",
    (g, a) => g.adjustAuthorization(a, "10.00"),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "cancelRelease",
    (g, a) => g.cancelRelease(a),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "cloneTransaction",
    (g, a) => g.cloneTransaction(a, {}),
    1,
  ],
  ["transaction_gateway", "TransactionGateway", "find", (g, a) => g.find(a), 1],
  [
    "transaction_gateway",
    "TransactionGateway",
    "packageTracking",
    (g, a) => g.packageTracking(a, {}),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "refund",
    (g, a) => g.refund(a),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "reverse",
    (g, a) => g.reverse(a),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "submitForPartialSettlement",
    (g, a) => g.submitForPartialSettlement(a, "10.00"),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "submitForSettlement",
    (g, a) => g.submitForSettlement(a),
    1,
  ],
  [
    "transaction_gateway",
    "TransactionGateway",
    "updateDetails",
    (g, a) => g.updateDetails(a, {}),
    1,
  ],
  ["transaction_gateway", "TransactionGateway", "void", (g, a) => g.void(a), 1],
  [
    "transaction_line_item_gateway",
    "TransactionLineItemGateway",
    "findAll",
    (g, a) => g.findAll(a),
    1,
  ],
  [
    "us_bank_account_gateway",
    "UsBankAccountGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
  [
    "us_bank_account_verification_gateway",
    "UsBankAccountVerificationGateway",
    "confirmMicroTransferAmounts",
    (g, a) => g.confirmMicroTransferAmounts(a, []),
    1,
  ],
  [
    "us_bank_account_verification_gateway",
    "UsBankAccountVerificationGateway",
    "find",
    (g, a) => g.find(a),
    1,
  ],
];

// Lists "<file>#<method>" for every gateway method whose body calls
// isInvalidPathSegment, by scanning the sources (methods are the two-space
// indented declarations of each gateway class).
function validatingMethodsInSources() {
  const found = [];

  fs.readdirSync(libDir)
    .filter((file) => file.endsWith("_gateway.js"))
    .forEach((file) => {
      let current = null;

      fs.readFileSync(path.join(libDir, file), "utf8")
        .split("\n")
        .forEach((line) => {
          const declaration = line.match(/^ {2}(?:async )?([A-Za-z_]+)\(/);

          if (declaration && !/^\s+(if|for|while|switch)\b/.test(line)) {
            current = declaration[1];
          }
          if (current && line.includes("isInvalidPathSegment")) {
            found.push(`${file.replace(/\.js$/, "")}#${current}`);
          }
        });
    });

  return found.filter((key, i) => found.indexOf(key) === i).sort();
}

describe("integer ids in request paths", () => {
  let requests, fakeGateway;

  beforeEach(() => {
    requests = [];

    // Records every request and never settles, so a test only observes what
    // the gateway sends (or refuses to send).
    function record(verb) {
      return function (url) {
        requests.push({ verb, url });

        return new Promise(() => {}); // eslint-disable-line no-empty-function
      };
    }

    fakeGateway = {
      config: { baseMerchantPath: () => "/merchants/m" },
      http: {
        get: record("get"),
        post: record("post"),
        put: record("put"),
        delete: record("delete"),
      },
    };
  });

  it("covers every gateway method that validates an id", () => {
    const covered = methods.map(([file, , method]) => `${file}#${method}`);
    const uncovered = validatingMethodsInSources().filter(
      (key) => !covered.includes(key)
    );

    assert.deepEqual(
      uncovered,
      [],
      "gateway methods that call isInvalidPathSegment are missing from the matrix"
    );
  });

  methods.forEach(
    ([file, name, method, invoke, idCount, ignoresFalsy = []]) => {
      Array.from({ length: idCount }, (_, i) => i).forEach((slot) => {
        // Calls the method with `value` as the id at `slot` and a valid string
        // for every other id.
        function call(value) {
          const Gateway = require(`../../../lib/braintree/${file}`)[name];
          const ids = Array.from({ length: idCount }, (_, i) =>
            i === slot ? value : VALID_ID
          );

          return invoke(new Gateway(fakeGateway), ...ids);
        }

        describe(`${name}#${method} (id ${slot + 1} of ${idCount})`, () => {
          [12345, 7, -7, Number.MAX_SAFE_INTEGER].forEach((id) => {
            it(`sends the request for integer ${id}`, () => {
              call(id);

              assert.equal(requests.length, 1);
              assert.include(requests[0].url, String(id));
              assert.notInclude(requests[0].url, "..");
            });
          });

          it("sends the request for the equivalent string id", () => {
            call("12345");

            assert.equal(requests.length, 1);
            assert.include(requests[0].url, "12345");
          });

          [1.5, NaN, Infinity, 1e21, true, {}, []]
            .filter((id) => id || !ignoresFalsy.includes(slot))
            .forEach((id) => {
              it(`rejects non-integer ${String(
                id
              )} without sending a request`, () => {
                return Promise.resolve(call(id)).then(
                  () => assert.fail("expected a rejection"),
                  (e) => {
                    assert.equal(e.type, "notFoundError");
                    assert.equal(requests.length, 0);
                  }
                );
              });
            });

          ["../victim/path", "12345/..", "1/2", "12.5"].forEach((id) => {
            it(`rejects string ${id} without sending a request`, () => {
              return Promise.resolve(call(id)).then(
                () => assert.fail("expected a rejection"),
                (e) => {
                  assert.equal(e.type, "notFoundError");
                  assert.equal(requests.length, 0);
                }
              );
            });
          });
        });
      });
    }
  );
});
