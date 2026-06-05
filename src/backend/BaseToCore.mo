import Map "mo:core/Map";
import Order "mo:core/Order";
import OrderedMap "mo:base/OrderedMap";

module {
  public func migrateOrderedMap<K, V>(old : OrderedMap.Map<K, V>, compare : (implicit : (K, K) -> Order.Order)) : Map.Map<K, V> {
    let ops = OrderedMap.Make(compare);
    let new = Map.empty<K, V>();
    for ((k, v) in ops.entries(old)) {
      new.add(k, v);
    };
    new;
  };
};
